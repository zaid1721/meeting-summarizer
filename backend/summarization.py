import os
from dotenv import load_dotenv
from google import genai

load_dotenv(os.path.join(os.path.dirname(__file__), "..", ".env"))

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))


def summarize_transcript(transcript):

    prompt = f"""
Summarize the following meeting transcript.

Provide:

1. Summary
2. Key Decisions
3. Action Items

Meeting Transcript:

{transcript}
"""

    response = client.models.generate_content(
        model="gemini-3.6-flash",
        contents=prompt
    )

    return response.text