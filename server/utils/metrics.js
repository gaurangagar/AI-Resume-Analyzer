/**
 * Metrics collection module for tracking performance benchmarks
 * Measures: PDF parsing speed, embedding generation, semantic matching accuracy
 */

class MetricsCollector {
  constructor() {
    this.metrics = {
      pdfParsing: [],
      embeddingGeneration: [],
      semanticMatching: [],
      overallAnalysis: [],
    };
  }

  /**
   * Tracks PDF parsing performance
   * @param {number} fileSizeBytes - Size of PDF in bytes
   * @param {number} durationMs - Time taken to parse
   * @param {number} textLength - Characters extracted
   */
  recordPdfParsing(fileSizeBytes, durationMs, textLength) {
    const record = {
      fileSizeBytes,
      durationMs,
      textLength,
      speedMBps: (fileSizeBytes / durationMs / 1024).toFixed(2),
      timestamp: new Date().toISOString(),
    };
    this.metrics.pdfParsing.push(record);
    console.log(`[PDF Parsing] ${(fileSizeBytes / 1024).toFixed(2)}KB parsed in ${durationMs}ms (${record.speedMBps} MB/s)`);
    return record;
  }

  /**
   * Tracks embedding generation performance
   * @param {number} textLength - Characters in text
   * @param {number} chunksCount - Number of chunks
   * @param {number} durationMs - Time taken
   */
  recordEmbeddingGeneration(textLength, chunksCount, durationMs) {
    const record = {
      textLength,
      chunksCount,
      durationMs,
      timePerChunkMs: (durationMs / chunksCount).toFixed(2),
      timestamp: new Date().toISOString(),
    };
    this.metrics.embeddingGeneration.push(record);
    console.log(`[Embeddings] Generated ${chunksCount} embeddings in ${durationMs}ms (${record.timePerChunkMs}ms/chunk)`);
    return record;
  }

  /**
   * Tracks semantic matching performance and accuracy
   * @param {array} topChunks - Retrieved chunks with scores
   * @param {number} durationMs - Time taken for matching
   * @param {boolean} isRelevant - Whether retrieved content was relevant (ground truth)
   */
  recordSemanticMatching(topChunks, durationMs, isRelevant = null) {
    const averageScore = topChunks.reduce((sum, c) => sum + c.score, 0) / topChunks.length;
    const record = {
      chunksRetrieved: topChunks.length,
      topScorePercentage: (topChunks[0].score * 100).toFixed(1),
      averageScorePercentage: (averageScore * 100).toFixed(1),
      durationMs,
      isRelevant,
      timestamp: new Date().toISOString(),
    };
    this.metrics.semanticMatching.push(record);
    console.log(`[Semantic Matching] Retrieved ${topChunks.length} chunks in ${durationMs}ms (avg relevance: ${record.averageScorePercentage}%)`);
    return record;
  }

  /**
   * Tracks overall analysis pipeline
   * @param {number} totalDurationMs - Total time for analysis
   * @param {object} analysisResult - The analysis schema result
   * @param {number} resumeFileSizeBytes - Resume file size
   */
  recordOverallAnalysis(totalDurationMs, analysisResult, resumeFileSizeBytes) {
    const record = {
      totalDurationMs,
      overallScore: analysisResult.overallScore,
      matchedSkillsCount: analysisResult.matchedSkills.length,
      missingSkillsCount: analysisResult.missingSkills.length,
      questionsGenerated: analysisResult.suggestedInterviewQuestions.length,
      resumeFileSizeMB: (resumeFileSizeBytes / (1024 * 1024)).toFixed(2),
      timestamp: new Date().toISOString(),
    };
    this.metrics.overallAnalysis.push(record);
    console.log(`[Overall Analysis] Completed in ${totalDurationMs}ms - Score: ${record.overallScore}, Skills: ${record.matchedSkillsCount}/${record.matchedSkillsCount + record.missingSkillsCount}`);
    return record;
  }

  /**
   * Get statistics for a metric type
   */
  getStats(metricType = 'overallAnalysis') {
    const data = this.metrics[metricType];
    if (data.length === 0) return null;

    const durations = data.map(d => d.durationMs || d.totalDurationMs);
    const avg = durations.reduce((a, b) => a + b, 0) / durations.length;
    const min = Math.min(...durations);
    const max = Math.max(...durations);

    return {
      count: data.length,
      averageDurationMs: avg.toFixed(2),
      minDurationMs: min,
      maxDurationMs: max,
      data: data
    };
  }

  /**
   * Generate performance summary report
   */
  generateReport() {
    const report = {
      timestamp: new Date().toISOString(),
      summaryByType: {},
      recommendations: []
    };

    for (const [type, records] of Object.entries(this.metrics)) {
      if (records.length > 0) {
        const stats = this.getStats(type);
        report.summaryByType[type] = stats;
      }
    }

    // Generate recommendations based on metrics
    const overallStats = report.summaryByType.overallAnalysis;
    if (overallStats && parseFloat(overallStats.averageDurationMs) > 5000) {
      report.recommendations.push("Consider optimizing embedding generation or increasing chunk size");
    }

    const matchingStats = report.summaryByType.semanticMatching;
    if (matchingStats && records.length > 0) {
      const avgRelevance = records.reduce((sum, r) => sum + (r.averageScorePercentage || 0), 0) / records.length;
      if (avgRelevance < 50) {
        report.recommendations.push("Consider fine-tuning embeddings or improving prompt engineering");
      }
    }

    return report;
  }

  /**
   * Calculate performance improvement (baseline vs current)
   */
  calculateImprovement(baselineDurationMs) {
    const overallStats = this.getStats('overallAnalysis');
    if (!overallStats) return null;

    const currentAvg = parseFloat(overallStats.averageDurationMs);
    const improvement = ((baselineDurationMs - currentAvg) / baselineDurationMs) * 100;

    return {
      baselineMs: baselineDurationMs,
      currentAverageMs: currentAvg,
      improvementPercent: improvement.toFixed(2),
      iterationsFaster: (baselineDurationMs / currentAvg).toFixed(2)
    };
  }
}

module.exports = MetricsCollector;