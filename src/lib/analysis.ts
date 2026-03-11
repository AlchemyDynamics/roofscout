import OpenAI from 'openai'

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

export interface Finding {
  category: 'shingle' | 'gutter' | 'structural' | 'water' | 'penetration' | 'other'
  description: string
  severity: 'low' | 'monitor' | 'urgent'
  location: string
  recommendation: string
}

export interface AnalysisResult {
  conditionScore: number
  summary: string
  findings: Finding[]
}

export async function analyzeRoofImages(imageUrls: string[]): Promise<AnalysisResult> {
  const imageContent = imageUrls.slice(0, 10).map((url) => ({
    type: 'image_url' as const,
    image_url: { url, detail: 'high' as const },
  }))

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    max_tokens: 2000,
    messages: [
      {
        role: 'system',
        content: `You are a professional roof inspector analyzing drone footage.
Evaluate the roof condition and return a JSON object with this exact structure:
{
  "conditionScore": <0-100, where 100 is perfect>,
  "summary": "<2-3 sentence executive summary>",
  "findings": [
    {
      "category": "<shingle|gutter|structural|water|penetration|other>",
      "description": "<what you see>",
      "severity": "<low|monitor|urgent>",
      "location": "<where on the roof>",
      "recommendation": "<what to do>"
    }
  ]
}
Return ONLY valid JSON, no markdown.`,
      },
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: 'Please analyze these drone roof inspection images and provide a detailed condition assessment.',
          },
          ...imageContent,
        ],
      },
    ],
  })

  const content = response.choices[0].message.content ?? '{}'
  return JSON.parse(content) as AnalysisResult
}
