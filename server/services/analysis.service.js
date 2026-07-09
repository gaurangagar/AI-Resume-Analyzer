const { z } = require("zod");
const { ChatGroq } = require("@langchain/groq");
const { ChatPromptTemplate } = require("@langchain/core/prompts");
const RAGService = require("./rag.service")
const { ChatGroq } = require("@langchain/groq");
const ANALYSIS_TEMPLATE = require("./prompts/analysis_template")

const ResumeAnalysisSchema = z.object({
    overallScore: z.number().min(0).max(100),

    matchedSkills: z.array(z.string()),

    missingSkills: z.array(z.string()),

    suggestedInterviewQuestions: z.array(
        z.object({
            question: z.string(),
            topic: z.string(),
        })
    ),

    feedback: z.string(),
});

const ragService = new RAGService({
    chunkSize: 5000,
    chunkOverlap: 50
})

async function analyzeResumeAndJD(resumeText, jobDescription) {
    const relevantChunks = await ragService.retrieveRelevantChunks(
        resumeText,
        jobDescription,
        5
    )

    const context = relevantChunks
        .map(
            (chunk, index) =>
                `[Chunk ${index + 1} | Relevance: ${(chunk.score * 100).toFixed(
                    1
                )}%]\n${chunk.content}`
        )
        .join("\n\n");

    console.log(
        `RAG context prepared: ${context.length} chars from ${relevantChunks.length} chunks`
    );

    const llm = new ChatGroq({
        apiKey: process.env.GROQ_API_KEY,
        model: "llama-3.3-70b-versatile",
        temperature: 0.7,
    });

    const jsonllm=llm.withStructuredOutput(
        ResumeAnalysisSchema,{
            name:"analysis_result"
        }
    )

    const prompt = ChatPromptTemplate.fromTemplate(
        ANALYSIS_TEMPLATE
    );

    const chain = prompt.pipe(jsonllm);

    const response = await chain.invoke({
        context,
        jobDescription,
    });

    console.log("LLM response received");

    return AnalysisSchema.parse(response);
}

module.exports = {
    ResumeAnalysisSchema,
    analyzeResumeAndJD
}