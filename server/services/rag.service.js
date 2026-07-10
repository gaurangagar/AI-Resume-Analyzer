const { RecursiveCharacterTextSplitter } = require("@langchain/textsplitters");

class RAGService {

    static embedder = null;

    constructor(options = {}) {
        this.chunkSize = options.chunkSize || 500;
        this.chunkOverlap = options.chunkOverlap || 50;
    }

    static async getEmbedder() {
        if (RAGService.embedder == null) {
            const { pipeline } = await import("@xenova/transformers");

            console.log("loading embedding model");

            RAGService.embedder = await pipeline(
                "feature-extraction",
                "Xenova/gte-small"
            );

            console.log("✅ Embedding model loaded successfully");
        }

        return RAGService.embedder;
    }

    async generateEmbeddings(text) {
        const model = await RAGService.getEmbedder();

        const output = await model(text, {
            pooling: "mean",
            normalize: true,
        });

        return Array.from(output.data);
    }

    cosineSimilarity(vecA, vecB) {
        let dotProduct = 0;
        let normA = 0;
        let normB = 0;

        for (let i = 0; i < vecA.length; i++) {
            dotProduct += vecA[i] * vecB[i];
            normA += vecA[i] * vecA[i];
            normB += vecB[i] * vecB[i];
        }

        return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
    }

    async splitIntoChunks(text) {
        const splitter = new RecursiveCharacterTextSplitter({
            chunkSize: this.chunkSize,
            chunkOverlap: this.chunkOverlap,
        });

        return splitter.splitText(text);
    }

    async retrieveRelevantChunks(
        resumeText,
        jobDescription,
        topK = 5
    ) {
        // Step 1
        const chunks = await this.splitIntoChunks(resumeText);
        console.log(`Split resume into ${chunks.length} chunks`);

        // Step 2
        const chunkEmbeddings = await Promise.all(
            chunks.map((chunk) => this.generateEmbeddings(chunk))
        );

        console.log(
            `Generated ${chunkEmbeddings.length} chunk embeddings`
        );

        // Step 3
        const jdEmbedding = await this.generateEmbeddings(jobDescription);

        // Step 4
        const scoredChunks = chunks.map((chunk, index) => ({
            content: chunk,
            score: this.cosineSimilarity(
                chunkEmbeddings[index],
                jdEmbedding
            ),
        }));

        // Step 5
        scoredChunks.sort((a, b) => b.score - a.score);

        const topChunks = scoredChunks.slice(
            0,
            Math.min(topK, scoredChunks.length)
        );

        console.log(
            `Retrieved top ${topChunks.length} chunks (scores: ${topChunks
                .map((c) => (c.score * 100).toFixed(1) + "%")
                .join(", ")})`
        );

        return topChunks;
    }
}

module.exports = RAGService;