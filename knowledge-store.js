import mysql from 'mysql2/promise';
import { mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import { basename, join } from 'node:path';

const stripFourByteCharacters = (value) => String(value ?? '').replace(/[\u{10000}-\u{10FFFF}]/gu, '�');
export const DEFAULT_KNOWLEDGE_BASE_ID = 'default';

function publicDocument(row) {
  return {
    id: row.id,
    knowledgeBaseId: row.knowledge_base_id || DEFAULT_KNOWLEDGE_BASE_ID,
    name: row.name,
    storageName: row.storage_name,
    extension: row.extension,
    chunks: Number(row.chunk_count) || 0,
    embeddingModel: row.embedding_model,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : new Date(row.created_at).toISOString(),
  };
}

function publicKnowledgeBase(row) {
  return {
    id: row.id,
    name: row.name,
    description: row.description || '',
    color: row.color || '#8CCDC6',
    documents: Number(row.document_count) || 0,
    chunks: Number(row.chunk_count) || 0,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : new Date(row.created_at).toISOString(),
    updatedAt: row.updated_at instanceof Date ? row.updated_at.toISOString() : new Date(row.updated_at).toISOString(),
  };
}

export class HybridKnowledgeStore {
  constructor({ root, host, port, user, password, database = 'flowdesk' }) {
    if (!/^[A-Za-z0-9_]+$/.test(database)) throw new Error('MYSQL_DATABASE 只能包含字母、数字和下划线');
    this.root = root;
    this.vectorDir = join(root, 'data', 'vectors');
    this.database = database;
    this.connectionOptions = {
      host: host || '127.0.0.1',
      port: Number(port) || 3308,
      user: user || 'root',
      password: password || '',
      charset: 'UTF8_GENERAL_CI',
    };
    this.pool = null;
    this.vectorBuffers = new Map();
    this.vectorBufferPromises = new Map();
  }

  async init() {
    await mkdir(this.vectorDir, { recursive: true });
    const bootstrap = await mysql.createConnection(this.connectionOptions);
    await bootstrap.query(`CREATE DATABASE IF NOT EXISTS \`${this.database}\` DEFAULT CHARACTER SET utf8`);
    await bootstrap.end();

    this.pool = mysql.createPool({
      ...this.connectionOptions,
      database: this.database,
      waitForConnections: true,
      connectionLimit: 6,
      queueLimit: 0,
    });

    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS kb_collections (
        id VARCHAR(64) NOT NULL,
        name VARCHAR(120) NOT NULL,
        description VARCHAR(500) NOT NULL DEFAULT '',
        color VARCHAR(16) NOT NULL DEFAULT '#8CCDC6',
        created_at DATETIME NOT NULL,
        updated_at DATETIME NOT NULL,
        PRIMARY KEY (id),
        KEY idx_collections_updated (updated_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8
    `);

    const now = new Date();
    await this.pool.query(
      `INSERT IGNORE INTO kb_collections (id, name, description, color, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [DEFAULT_KNOWLEDGE_BASE_ID, '我的知识库', '由原有资料自动迁移的默认知识库', '#8CCDC6', now, now],
    );

    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS kb_documents (
        id VARCHAR(64) NOT NULL,
        knowledge_base_id VARCHAR(64) NOT NULL,
        name VARCHAR(255) NOT NULL,
        storage_name VARCHAR(255) NULL,
        extension VARCHAR(16) NOT NULL,
        chunk_count INT NOT NULL DEFAULT 0,
        embedding_model VARCHAR(96) NOT NULL,
        created_at DATETIME NOT NULL,
        PRIMARY KEY (id),
        KEY idx_documents_knowledge_base (knowledge_base_id),
        KEY idx_documents_model (embedding_model),
        KEY idx_documents_created (created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8
    `);

    const [knowledgeBaseColumns] = await this.pool.query("SHOW COLUMNS FROM kb_documents LIKE 'knowledge_base_id'");
    if (!knowledgeBaseColumns.length) {
      await this.pool.query('ALTER TABLE kb_documents ADD COLUMN knowledge_base_id VARCHAR(64) NULL AFTER id');
      await this.pool.query('UPDATE kb_documents SET knowledge_base_id = ? WHERE knowledge_base_id IS NULL OR knowledge_base_id = ?', [DEFAULT_KNOWLEDGE_BASE_ID, '']);
      await this.pool.query('ALTER TABLE kb_documents MODIFY knowledge_base_id VARCHAR(64) NOT NULL');
    }
    const [knowledgeBaseIndexes] = await this.pool.query("SHOW INDEX FROM kb_documents WHERE Key_name = 'idx_documents_knowledge_base'");
    if (!knowledgeBaseIndexes.length) await this.pool.query('ALTER TABLE kb_documents ADD KEY idx_documents_knowledge_base (knowledge_base_id)');

    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS kb_chunks (
        id VARCHAR(64) NOT NULL,
        document_id VARCHAR(64) NOT NULL,
        chunk_index INT NOT NULL,
        content LONGTEXT NOT NULL,
        embedding_model VARCHAR(96) NOT NULL,
        vector_path VARCHAR(255) NOT NULL,
        vector_offset BIGINT NOT NULL,
        vector_dimensions INT NOT NULL,
        PRIMARY KEY (id),
        UNIQUE KEY uq_document_chunk (document_id, chunk_index),
        KEY idx_chunks_document (document_id),
        KEY idx_chunks_model (embedding_model),
        CONSTRAINT fk_chunks_document FOREIGN KEY (document_id)
          REFERENCES kb_documents (id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8
    `);

    return this;
  }

  async close() {
    if (this.pool) await this.pool.end();
    this.pool = null;
  }

  async listKnowledgeBases() {
    const [rows] = await this.pool.query(`
      SELECT
        b.id, b.name, b.description, b.color, b.created_at, b.updated_at,
        COUNT(DISTINCT d.id) AS document_count,
        COALESCE(SUM(d.chunk_count), 0) AS chunk_count
      FROM kb_collections b
      LEFT JOIN kb_documents d ON d.knowledge_base_id = b.id
      GROUP BY b.id, b.name, b.description, b.color, b.created_at, b.updated_at
      ORDER BY b.updated_at DESC, b.created_at ASC
    `);
    return rows.map(publicKnowledgeBase);
  }

  async createKnowledgeBase({ name, description = '', color = '#8CCDC6' }) {
    const id = crypto.randomUUID();
    const cleanName = stripFourByteCharacters(name).trim().slice(0, 120);
    if (!cleanName) throw new Error('知识库名称不能为空');
    const cleanDescription = stripFourByteCharacters(description).trim().slice(0, 500);
    const cleanColor = /^#[0-9A-Fa-f]{6}$/.test(color) ? color.toUpperCase() : '#8CCDC6';
    const now = new Date();
    await this.pool.query(
      `INSERT INTO kb_collections (id, name, description, color, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [id, cleanName, cleanDescription, cleanColor, now, now],
    );
    const [rows] = await this.pool.query(
      `SELECT id, name, description, color, created_at, updated_at, 0 AS document_count, 0 AS chunk_count
       FROM kb_collections WHERE id = ?`,
      [id],
    );
    return publicKnowledgeBase(rows[0]);
  }

  async knowledgeBaseExists(knowledgeBaseId) {
    const [rows] = await this.pool.query('SELECT id FROM kb_collections WHERE id = ? LIMIT 1', [knowledgeBaseId]);
    return rows.length > 0;
  }

  async deleteKnowledgeBase(knowledgeBaseId) {
    if (!knowledgeBaseId || knowledgeBaseId === DEFAULT_KNOWLEDGE_BASE_ID) {
      throw new Error('默认知识库不能删除');
    }
    const [rows] = await this.pool.query(
      `SELECT b.id, COUNT(d.id) AS document_count
       FROM kb_collections b
       LEFT JOIN kb_documents d ON d.knowledge_base_id = b.id
       WHERE b.id = ?
       GROUP BY b.id`,
      [knowledgeBaseId],
    );
    if (!rows.length) return false;
    if (Number(rows[0].document_count) > 0) throw new Error('请先删除知识库中的文档');
    await this.pool.query('DELETE FROM kb_collections WHERE id = ?', [knowledgeBaseId]);
    return true;
  }

  async listDocuments(knowledgeBaseId = DEFAULT_KNOWLEDGE_BASE_ID) {
    const [rows] = await this.pool.query(`
      SELECT id, knowledge_base_id, name, storage_name, extension, chunk_count, embedding_model, created_at
      FROM kb_documents
      WHERE knowledge_base_id = ?
      ORDER BY created_at DESC, id DESC
    `, [knowledgeBaseId]);
    return rows.map(publicDocument);
  }

  async status(knowledgeBaseId = DEFAULT_KNOWLEDGE_BASE_ID) {
    const [documents, countRows] = await Promise.all([
      this.listDocuments(knowledgeBaseId),
      this.pool.query(
        `SELECT COUNT(*) AS total
         FROM kb_chunks c
         INNER JOIN kb_documents d ON d.id = c.document_id
         WHERE d.knowledge_base_id = ?`,
        [knowledgeBaseId],
      ),
    ]);
    return {
      documents,
      chunks: Number(countRows[0][0]?.total) || 0,
      storage: 'mysql+vector-files',
    };
  }

  async addDocument(documentItem, pieces, embeddings, chunkIds = []) {
    if (!pieces.length || pieces.length !== embeddings.length) throw new Error('文本片段和向量数量不一致');
    const dimensions = embeddings[0]?.length || 0;
    if (!dimensions || embeddings.some((embedding) => embedding.length !== dimensions)) throw new Error('向量维度不一致');

    const knowledgeBaseId = documentItem.knowledgeBaseId || DEFAULT_KNOWLEDGE_BASE_ID;
    if (!await this.knowledgeBaseExists(knowledgeBaseId)) throw new Error('目标知识库不存在');
    const vectorFile = `${documentItem.id}.f32`;
    const finalPath = join(this.vectorDir, vectorFile);
    const temporaryPath = `${finalPath}.tmp`;
    const vectorBuffer = Buffer.allocUnsafe(pieces.length * dimensions * 4);
    let cursor = 0;
    for (const embedding of embeddings) {
      for (const value of embedding) {
        vectorBuffer.writeFloatLE(Number(value) || 0, cursor);
        cursor += 4;
      }
    }
    await writeFile(temporaryPath, vectorBuffer);
    await rename(temporaryPath, finalPath);

    const connection = await this.pool.getConnection();
    try {
      await connection.beginTransaction();
      await connection.query(
        `INSERT INTO kb_documents
          (id, knowledge_base_id, name, storage_name, extension, chunk_count, embedding_model, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          documentItem.id,
          knowledgeBaseId,
          stripFourByteCharacters(documentItem.name),
          documentItem.storageName || null,
          documentItem.extension || 'TXT',
          pieces.length,
          documentItem.embeddingModel,
          new Date(documentItem.createdAt || Date.now()),
        ],
      );

      const values = pieces.map((content, index) => [
        chunkIds[index] || `${documentItem.id}:${index}`,
        documentItem.id,
        index,
        stripFourByteCharacters(content),
        documentItem.embeddingModel,
        vectorFile,
        index * dimensions * 4,
        dimensions,
      ]);
      await connection.query(
        `INSERT INTO kb_chunks
          (id, document_id, chunk_index, content, embedding_model, vector_path, vector_offset, vector_dimensions)
         VALUES ?`,
        [values],
      );
      await connection.commit();
      await this.pool.query('UPDATE kb_collections SET updated_at = ? WHERE id = ?', [new Date(), knowledgeBaseId]);
      this.touchVectorBuffer(vectorFile, vectorBuffer);
      this.vectorBufferPromises.delete(vectorFile);
    } catch (error) {
      await connection.rollback();
      try { await unlink(finalPath); } catch {}
      throw error;
    } finally {
      connection.release();
    }
  }

  async replaceDocumentEmbeddings(documentId, embeddingModel, embeddings) {
    if (!/^[A-Za-z0-9._-]{1,96}$/.test(embeddingModel)) throw new Error('嵌入模型标识无效');
    if (!embeddings.length) throw new Error('没有可写入的向量');
    const dimensions = embeddings[0]?.length || 0;
    if (!dimensions || embeddings.some((embedding) => embedding.length !== dimensions)) throw new Error('向量维度不一致');

    const [rows] = await this.pool.query(
      `SELECT c.id, c.chunk_index, d.knowledge_base_id
       FROM kb_chunks c
       INNER JOIN kb_documents d ON d.id = c.document_id
       WHERE c.document_id = ?
       ORDER BY c.chunk_index ASC`,
      [documentId],
    );
    if (rows.length !== embeddings.length) throw new Error('文档片段数量在重建索引期间发生变化');

    const vectorFile = `${documentId}-${embeddingModel}-${Date.now()}.f32`;
    const finalPath = join(this.vectorDir, vectorFile);
    const temporaryPath = `${finalPath}.tmp`;
    const vectorBuffer = Buffer.allocUnsafe(embeddings.length * dimensions * 4);
    let cursor = 0;
    for (const embedding of embeddings) {
      for (const value of embedding) {
        vectorBuffer.writeFloatLE(Number(value) || 0, cursor);
        cursor += 4;
      }
    }
    await writeFile(temporaryPath, vectorBuffer);
    await rename(temporaryPath, finalPath);

    const connection = await this.pool.getConnection();
    try {
      await connection.beginTransaction();
      const offsets = rows.flatMap((row, index) => [Number(row.chunk_index), index * dimensions * 4]);
      const offsetCases = rows.map(() => 'WHEN ? THEN ?').join(' ');
      await connection.query(
        `UPDATE kb_chunks
         SET embedding_model = ?, vector_path = ?, vector_dimensions = ?,
             vector_offset = CASE chunk_index ${offsetCases} ELSE vector_offset END
         WHERE document_id = ?`,
        [embeddingModel, vectorFile, dimensions, ...offsets, documentId],
      );
      await connection.query('UPDATE kb_documents SET embedding_model = ? WHERE id = ?', [embeddingModel, documentId]);
      await connection.query('UPDATE kb_collections SET updated_at = ? WHERE id = ?', [new Date(), rows[0].knowledge_base_id]);
      await connection.commit();
      this.touchVectorBuffer(vectorFile, vectorBuffer);
      this.vectorBufferPromises.delete(vectorFile);
    } catch (error) {
      await connection.rollback();
      try { await unlink(finalPath); } catch {}
      throw error;
    } finally {
      connection.release();
    }
    return { documentId, chunks: rows.length, embeddingModel };
  }

  async deleteDocument(documentId, knowledgeBaseId) {
    const [documentRows] = await this.pool.query(
      `SELECT id, knowledge_base_id, name, storage_name, extension, chunk_count, embedding_model, created_at
       FROM kb_documents WHERE id = ? ${knowledgeBaseId ? 'AND knowledge_base_id = ?' : ''}`,
      knowledgeBaseId ? [documentId, knowledgeBaseId] : [documentId],
    );
    if (!documentRows.length) return null;
    const [vectorRows] = await this.pool.query(
      'SELECT DISTINCT vector_path FROM kb_chunks WHERE document_id = ?',
      [documentId],
    );
    await this.pool.query('DELETE FROM kb_documents WHERE id = ?', [documentId]);
    await this.pool.query('UPDATE kb_collections SET updated_at = ? WHERE id = ?', [new Date(), documentRows[0].knowledge_base_id]);
    for (const row of vectorRows) {
      const vectorFile = basename(row.vector_path);
      this.vectorBuffers.delete(vectorFile);
      this.vectorBufferPromises.delete(vectorFile);
      try { await unlink(join(this.vectorDir, vectorFile)); } catch {}
    }
    return publicDocument(documentRows[0]);
  }

  // LRU 淘汰：向量文件缓存无上限时单文档 ~3MB 只增不减；
  // 命中时移到 Map 尾部，超上限从头部（最久未用）淘汰。
  touchVectorBuffer(vectorFile, buffer) {
    this.vectorBuffers.delete(vectorFile);
    this.vectorBuffers.set(vectorFile, buffer);
    const MAX_CACHED_VECTOR_FILES = 24;
    while (this.vectorBuffers.size > MAX_CACHED_VECTOR_FILES) {
      const oldest = this.vectorBuffers.keys().next().value;
      this.vectorBuffers.delete(oldest);
    }
  }

  async readVector(vectorPath, offset, dimensions) {
    const vectorFile = basename(vectorPath);
    let buffer = this.vectorBuffers.get(vectorFile);
    if (buffer) this.touchVectorBuffer(vectorFile, buffer);
    if (!buffer) {
      let pending = this.vectorBufferPromises.get(vectorFile);
      if (!pending) {
        pending = readFile(join(this.vectorDir, vectorFile)).then((value) => {
          this.touchVectorBuffer(vectorFile, value);
          this.vectorBufferPromises.delete(vectorFile);
          return value;
        }, (error) => {
          this.vectorBufferPromises.delete(vectorFile);
          throw error;
        });
        this.vectorBufferPromises.set(vectorFile, pending);
      }
      buffer = await pending;
    }
    const start = Number(offset);
    const length = Number(dimensions);
    if (start < 0 || length <= 0 || start + length * 4 > buffer.length) throw new Error(`向量文件损坏：${vectorFile}`);
    const embedding = new Array(length);
    for (let index = 0; index < length; index += 1) embedding[index] = buffer.readFloatLE(start + index * 4);
    return embedding;
  }

  async chunksWithEmbeddings({ knowledgeBaseId = DEFAULT_KNOWLEDGE_BASE_ID, embeddingModel, limit } = {}) {
    const conditions = [];
    const parameters = [knowledgeBaseId];
    conditions.push('d.knowledge_base_id = ?');
    if (embeddingModel) {
      conditions.push('c.embedding_model = ?');
      parameters.push(embeddingModel);
    }
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const limitClause = Number.isFinite(Number(limit)) ? 'LIMIT ?' : '';
    if (limitClause) parameters.push(Math.max(1, Number(limit)));
    const [rows] = await this.pool.query(
      `SELECT
         c.id, c.document_id, c.chunk_index, c.content, c.embedding_model,
         c.vector_path, c.vector_offset, c.vector_dimensions,
         d.name AS document_name
       FROM kb_chunks c
       INNER JOIN kb_documents d ON d.id = c.document_id
       ${where}
       ORDER BY d.created_at DESC, c.chunk_index DESC
       ${limitClause}`,
      parameters,
    );
    return Promise.all(rows.map(async (row) => ({
      id: row.id,
      documentId: row.document_id,
      document: row.document_name,
      index: Number(row.chunk_index),
      content: row.content,
      embeddingModel: row.embedding_model,
      embedding: await this.readVector(row.vector_path, row.vector_offset, row.vector_dimensions),
    })));
  }
}

export function knowledgeStoreFromEnvironment(root) {
  return new HybridKnowledgeStore({
    root,
    host: process.env.MYSQL_HOST || '127.0.0.1',
    port: process.env.MYSQL_PORT || 3308,
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || 'mysql',
    database: process.env.MYSQL_DATABASE || 'flowdesk',
  });
}
