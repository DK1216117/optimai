import json
import re
import google.generativeai as genai
from app.config import settings

# Initialize Gemini if key is provided
is_gemini_active = False
if settings.GEMINI_API_KEY:
    try:
        genai.configure(api_key=settings.GEMINI_API_KEY)
        is_gemini_active = True
    except Exception:
        pass

def evaluate_productivity_daily(
    focus_areas: list[str],
    focus_ratings: dict[str, int],
    completed_tasks: list[dict],
    missed_tasks: list[dict],
    self_rating: int,
    daily_note: str | None
) -> dict:
    """
    Evaluates daily performance using the Gemini API, falling back to a detailed rule-based generator if offline.
    """
    
    # Format the inputs for the prompt/heuristics
    comp_titles = [t["title"] for t in completed_tasks]
    miss_titles = [t["title"] for t in missed_tasks]
    focus_str = ", ".join([f"{f} (Proficiency: {focus_ratings.get(f, 'N/A')}/10)" for f in focus_areas if f])
    
    prompt = f"""
    You are an encouraging, expert AI productivity coach. Analyze the user's daily activity:
    - User's Focus Areas: {focus_str}
    - Tasks Completed Today: {', '.join(comp_titles) if comp_titles else 'None'}
    - Tasks Missed/Remaining: {', '.join(miss_titles) if miss_titles else 'None'}
    - User's Daily Self-Rating: {self_rating}/10
    - Daily Note: "{daily_note or 'No extra notes provided.'}"

    Please evaluate their productivity today. Keep the tone warm, positive, encouraging, and constructive.
    Provide your evaluation strictly as a valid JSON object with the following fields:
    1. "feedback": A detailed, supportive paragraph comparing planned vs completed work and coaching the user.
    2. "strengths": A short list or paragraph highlighting what they did well (e.g. focus, completion of hard tasks, consistency).
    3. "improvements": A paragraph identifying general areas where they could improve without sounding negative.
    4. "suggestions": Actionable tips or suggestions for them to have a better, more focused day tomorrow.
    5. "motivational_message": A highly motivating, short encouraging quote or statement customized to their focus area.

    Ensure the response is ONLY valid JSON. Do not include markdown code block syntax (like ```json ... ```).
    """

    if is_gemini_active:
        try:
            model = genai.GenerativeModel('gemini-1.5-flash')
            response = model.generate_content(prompt)
            text = response.text.strip()
            
            # Extract JSON if wrapped in markdown blocks
            json_match = re.search(r'\{.*\}', text, re.DOTALL)
            if json_match:
                text = json_match.group(0)
                
            data = json.loads(text)
            # Validate required fields are present
            required_keys = ["feedback", "strengths", "improvements", "suggestions", "motivational_message"]
            if all(k in data for k in required_keys):
                return data
        except Exception:
            # Fall back to heuristic engine if API fails
            pass

    # Heuristic Fallback Engine
    # Generate high-quality structured feedback based on task completions & ratings
    total_tasks = len(completed_tasks) + len(missed_tasks)
    completion_rate = (len(completed_tasks) / total_tasks * 100) if total_tasks > 0 else 0
    
    # Tailor feedback based on completion rate and rating
    if completion_rate >= 80 or self_rating >= 8:
        feedback = f"Outstanding job today! You showed incredible dedication to your focus areas of {', '.join(focus_areas)}. By managing to complete {len(completed_tasks)} tasks, you've set a very strong pace for your goals. The notes you logged show you're maintaining a highly constructive mindset."
        strengths = "Excellent completion rate and strong consistency. You successfully tackled high-priority items and stayed focused on your targets."
        improvements = "To optimize further, look into pacing yourself earlier in the day to avoid a late-afternoon rush, ensuring your energy levels stay balanced."
        suggestions = "Plan your top 3 'Most Important Tasks' for tomorrow first thing. Keep this momentum but ensure you schedule a 15-minute break between heavy focus sessions."
        motivational_message = "Success is the sum of small efforts, repeated day in and day out. Keep burning bright!"
    elif completion_rate >= 40 or self_rating >= 5:
        feedback = f"Good effort today! You made progress on your focus areas ({', '.join(focus_areas)}). You completed {len(completed_tasks)} tasks but missed {len(missed_tasks)}. That is perfectly normal—productivity is a journey of consistency, not perfection."
        strengths = "You started strong and completed key items. Even with disruptions, you logged a check-in and remained committed to tracking your habits."
        improvements = "Try to analyze why some tasks got missed—was it due to underestimating their complexity or external distractions?"
        suggestions = "Break down the remaining {len(missed_tasks)} tasks into smaller, bite-sized actions of 15 minutes each. Try using the Pomodoro technique to complete them."
        motivational_message = "Tomorrow is a fresh canvas. Focus on progress, not perfection!"
    else:
        feedback = f"Today had its challenges, but showing up to check in and rate yourself is a major win for building long-term consistency. You completed {len(completed_tasks)} task(s) and had {len(missed_tasks)} left over, but this provides excellent baseline data to rebuild tomorrow."
        strengths = "Your honesty and willingness to complete the check-in is your greatest strength today. Tracking low-productivity days is key to overcoming blocks."
        improvements = "Task overload might have occurred today. Setting fewer, more achievable goals will help rebuild your confidence."
        suggestions = "For tomorrow, schedule only ONE primary task. Once that is completed, everything else is a bonus. Lower the barrier to entry to build momentum."
        motivational_message = "The secret of getting ahead is getting started. Tomorrow, we start small and build up!"

    return {
        "feedback": feedback,
        "strengths": strengths,
        "improvements": improvements,
        "suggestions": suggestions,
        "motivational_message": motivational_message
    }
