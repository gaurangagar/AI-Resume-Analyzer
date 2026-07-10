/**
 * Accuracy Testing Suite for Resume-Job Matching
 * Tests semantic matching accuracy and relevance scoring
 * Run: node server/utils/accuracy-tester.js
 */

const RAGService = require("../services/rag.service");

// Test cases with ground truth relevance
const TEST_CASES = [
  {
    name: "React Developer Job Match",
    resume: "5 years React experience. Built SPAs with Redux and React Router. Used styled-components for CSS-in-JS.",
    jobDescription: "React Developer needed. Must have React and component library experience.",
    expectedRelevantCount: 2, // React, components/library mentioned
    shouldMatch: true,
  },
  {
    name: "Python Django Backend Job Match",
    resume: "Expert in Python, Django, PostgreSQL. Built REST APIs. Experience with Celery task queue.",
    jobDescription: "Senior Django Developer. Need PostgreSQL and REST API expertise.",
    expectedRelevantCount: 2, // Django, PostgreSQL, REST APIs
    shouldMatch: true,
  },
  {
    name: "Unrelated Skills Match",
    resume: "iOS Swift developer with 7 years mobile app development. Expert in SwiftUI and CoreData.",
    jobDescription: "Full-stack Node.js and React developer required. MongoDB experience essential.",
    expectedRelevantCount: 1, // Possibly developer/experience terms match
    shouldMatch: false,
  },
  {
    name: "Partial Skills Match",
    resume: "JavaScript developer. Node.js and Express experience. Learning React.",
    jobDescription: "Senior Full-Stack JavaScript. Need Node.js, React, and MongoDB expertise.",
    expectedRelevantCount: 2, // JavaScript, Node.js match
    shouldMatch: true,
  },
  {
    name: "Architecture & System Design Match",
    resume: "Designed microservices architecture with Kubernetes. Experience with Docker containerization and CI/CD.",
    jobDescription: "We need someone with microservices and Kubernetes experience.",
    expectedRelevantCount: 2, // Microservices, Kubernetes
    shouldMatch: true,
  },
];

async function runAccuracyTests() {
  console.log("🧪 Starting Resume-Job Matching Accuracy Tests\n");
  console.log("=".repeat(70));

  const ragService = new RAGService({
    chunkSize: 500,
    chunkOverlap: 50,
  });

  let passedTests = 0;
  let totalTests = TEST_CASES.length;
  const results = [];

  for (const testCase of TEST_CASES) {
    console.log(`\n📋 TEST: ${testCase.name}`);
    console.log("-".repeat(70));

    try {
      const startTime = Date.now();
      const topChunks = await ragService.retrieveRelevantChunks(
        testCase.resume,
        testCase.jobDescription,
        5
      );
      const duration = Date.now() - startTime;

      const relevantChunks = topChunks.filter((c) => c.score > 0.5);
      const averageScore = topChunks.reduce((sum, c) => sum + c.score, 0) / topChunks.length;
      const maxScore = topChunks[0].score;

      // Determine if test passed
      const thresholdReached = averageScore > 0.4;
      const testPassed = testCase.shouldMatch ? thresholdReached : !thresholdReached;

      const result = {
        testName: testCase.name,
        passed: testPassed,
        duration,
        topScorePercentage: (maxScore * 100).toFixed(1),
        averageScorePercentage: (averageScore * 100).toFixed(1),
        relevantChunksCount: relevantChunks.length,
        shouldMatch: testCase.shouldMatch,
        totalChunks: topChunks.length,
      };

      results.push(result);

      console.log(`✏️  Resume Preview: "${testCase.resume.substring(0, 60)}..."`);
      console.log(
        `📝 Job Description: "${testCase.jobDescription.substring(0, 60)}..."`
      );
      console.log(`\n📊 Results:`);
      console.log(`   Max Relevance Score: ${result.topScorePercentage}%`);
      console.log(`   Average Score: ${result.averageScorePercentage}%`);
      console.log(`   Relevant Chunks: ${result.relevantChunksCount}/${result.totalChunks}`);
      console.log(`   Processing Time: ${duration}ms`);

      if (testPassed) {
        console.log(`✅ TEST PASSED - Match detection: ${testCase.shouldMatch ? "MATCHED ✓" : "NOT MATCHED ✓"}`);
        passedTests++;
      } else {
        console.log(
          `❌ TEST FAILED - Expected: ${testCase.shouldMatch ? "match" : "no match"}, Got: ${testCase.shouldMatch ? "no match" : "match"}`
        );
      }

      // Show top chunk details
      console.log(`\n🔍 Top Chunk:`);
      console.log(`   Score: ${(topChunks[0].score * 100).toFixed(1)}%`);
      console.log(`   Content: "${topChunks[0].content.substring(0, 80)}..."`);
    } catch (error) {
      console.error(`❌ TEST ERROR: ${error.message}`);
      results.push({
        testName: testCase.name,
        passed: false,
        error: error.message,
      });
    }
  }

  // Summary Report
  console.log("\n" + "=".repeat(70));
  console.log("📊 ACCURACY TEST SUMMARY");
  console.log("=".repeat(70));

  console.log(`\n✅ Passed: ${passedTests}/${totalTests} tests`);
  console.log(`❌ Failed: ${totalTests - passedTests}/${totalTests} tests`);
  console.log(`📈 Accuracy Rate: ${((passedTests / totalTests) * 100).toFixed(1)}%`);

  console.log("\n📋 Test Details:");
  results.forEach((result, idx) => {
    const status = result.passed ? "✅ PASS" : "❌ FAIL";
    const score = result.averageScorePercentage ? ` - Score: ${result.averageScorePercentage}%` : "";
    console.log(`   ${idx + 1}. ${status}: ${result.testName}${score}`);
  });

  // Performance metrics
  const avgDuration = results.reduce((sum, r) => sum + (r.duration || 0), 0) / results.length;
  console.log(`\n⏱️  Average Processing Time: ${avgDuration.toFixed(2)}ms`);

  // Semantic matching accuracy
  const avgAccuracy = results.reduce((sum, r) => sum + parseFloat(r.averageScorePercentage || 0), 0) / results.length;
  console.log(`🎯 Average Semantic Relevance Score: ${avgAccuracy.toFixed(1)}%`);

  console.log("\n💡 Key Insights for Resume:");
  console.log("   • Semantic similarity matching: " + ((passedTests / totalTests) * 100).toFixed(0) + "% accuracy");
  console.log("   • Average matching time: " + avgDuration.toFixed(0) + "ms per resume");
  console.log("   • Context relevance accuracy: " + avgAccuracy.toFixed(1) + "%");

  console.log("\n" + "=".repeat(70));
}

// Run tests
runAccuracyTests().catch(console.error);