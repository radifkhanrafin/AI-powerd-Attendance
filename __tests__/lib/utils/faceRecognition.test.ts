import {
  compareFaceEmbeddings,
  matchFaceAgainstDatabase,
  detectFacesInImage,
  extractFaceEmbedding,
} from '@/lib/utils/faceRecognition';

describe('Face recognition utilities', () => {
  describe('compareFaceEmbeddings', () => {
    it('should return 1 for identical embeddings (distance=0)', () => {
      const embedding = [0.1, 0.2, 0.3, 0.4];
      const similarity = compareFaceEmbeddings(embedding, embedding);
      // 1 / (1 + 0) = 1
      expect(similarity).toBeCloseTo(1, 5);
    });

    it('should return a value between 0 and 1 for different embeddings', () => {
      const e1 = [1, 0, 0, 0];
      const e2 = [0, 1, 0, 0];
      const similarity = compareFaceEmbeddings(e1, e2);
      expect(similarity).toBeGreaterThan(0);
      expect(similarity).toBeLessThan(1);
    });

    it('should return 0 for embeddings with different lengths', () => {
      expect(compareFaceEmbeddings([1, 2], [1, 2, 3])).toBe(0);
    });

    it('should return lower similarity for more distant embeddings', () => {
      const base = [0, 0, 0];
      const close = [0.1, 0.1, 0.1];
      const far = [10, 10, 10];
      const simClose = compareFaceEmbeddings(base, close);
      const simFar = compareFaceEmbeddings(base, far);
      expect(simClose).toBeGreaterThan(simFar);
    });

    it('should handle empty embeddings (both empty = distance 0 → similarity 1)', () => {
      expect(compareFaceEmbeddings([], [])).toBeCloseTo(1, 5);
    });
  });

  describe('matchFaceAgainstDatabase', () => {
    const studentEmbeddings = [
      { studentId: 'stu1', embedding: [1, 0, 0, 0] },
      { studentId: 'stu2', embedding: [0, 1, 0, 0] },
      { studentId: 'stu3', embedding: [0, 0, 1, 0] },
    ];

    it('should return matches sorted by confidence descending', async () => {
      const detected = [1, 0, 0, 0]; // closest to stu1
      const matches = await matchFaceAgainstDatabase(detected, studentEmbeddings);
      expect(matches.length).toBe(3);
      expect(matches[0].studentId).toBe('stu1');
      expect(matches[0].confidence).toBeGreaterThan(matches[1].confidence);
    });

    it('should mark best match as matched when confidence > 0.6', async () => {
      const detected = [1, 0, 0, 0]; // identical to stu1 → similarity=1
      const matches = await matchFaceAgainstDatabase(detected, studentEmbeddings);
      expect(matches[0].matched).toBe(true);
    });

    it('should return all unmatched when no embedding is close', async () => {
      const detected = [100, 100, 100, 100];
      const matches = await matchFaceAgainstDatabase(detected, studentEmbeddings);
      // all embeddings have small values; distance to [100,...] is large → low sim
      const anyMatched = matches.some((m) => m.matched);
      // With euclidean distance, similarity = 1/(1 + ~173) ≈ 0.006, so none should match
      expect(anyMatched).toBe(false);
    });

    it('should handle empty student list', async () => {
      const matches = await matchFaceAgainstDatabase([1, 0], []);
      expect(matches).toEqual([]);
    });
  });

  describe('detectFacesInImage', () => {
    it('should return success with embedding for non-empty image data', async () => {
      const result = await detectFacesInImage('base64-image-data');
      expect(result.success).toBe(true);
      expect(result.detected).toBe(true);
      expect(result.confidence).toBeGreaterThan(0);
      expect(Array.isArray(result.embedding)).toBe(true);
      expect(result.embedding!.length).toBe(128);
    });

    it('should fail when imageData is empty', async () => {
      const result = await detectFacesInImage('');
      expect(result.success).toBe(false);
      expect(result.detected).toBe(false);
      expect(result.error).toBe('No image provided');
    });
  });

  describe('extractFaceEmbedding', () => {
    it('should extract embedding from valid image data', async () => {
      const result = await extractFaceEmbedding('some-image');
      expect(result.success).toBe(true);
      expect(result.detected).toBe(true);
      expect(result.embedding).toBeDefined();
    });

    it('should fail when no face detected (empty input)', async () => {
      const result = await extractFaceEmbedding('');
      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });
  });
});
