const DIM = 64;

export function generateEmbedding(text) {
  const vector = new Float32Array(DIM);
  if (!text) return vector;

  const normalized = text.toLowerCase().replace(/[^a-záéíóúñ0-9\s]/g, ' ');
  const tokens = normalized.split(/\s+/).filter(t => t.length > 1);
  if (tokens.length === 0) return vector;

  for (const token of tokens) {
    for (let i = 0; i < token.length - 1; i++) {
      const bigram = token.slice(i, i + 2);
      let h = 5381;
      for (let j = 0; j < bigram.length; j++) {
        h = ((h << 5) + h) ^ bigram.charCodeAt(j);
        h = h | 0;
      }
      vector[Math.abs(h) % DIM] += 1;
    }
  }

  let norm = 0;
  for (let i = 0; i < DIM; i++) norm += vector[i] * vector[i];
  norm = Math.sqrt(norm);
  if (norm > 0) {
    for (let i = 0; i < DIM; i++) vector[i] /= norm;
  }

  return vector;
}

export function serializeEmbedding(vector) {
  return Buffer.from(vector.buffer);
}

export function deserializeEmbedding(buffer) {
  return new Float32Array(buffer.buffer, buffer.byteOffset, buffer.byteLength / 4);
}

export function cosineSimilarity(a, b) {
  let dot = 0, normA = 0, normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}
