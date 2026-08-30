import os
from typing import Optional
from crewai import Agent, Task, Crew, Process, LLM
from app.tools.student_tools import get_student_tools
from app.services.auth_context_service import AuthContext
from app.utils.logger import logger

class StudentAgent:
    """
    CrewAI Agent responsible for retrieving grounded student data using authorized tools.
    """
    def __init__(self, auth_context: AuthContext):
        self.auth_context = auth_context
        self.tools = get_student_tools(auth_context)
        
        api_key = os.getenv("GROQ_API_KEY", "")
        model_name = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")
        
        if api_key:
            model_id = model_name if model_name.startswith("openai/") else f"openai/{model_name}"
            try:
                logger.info(f"Initializing LLM with model: {model_id}")
                self.llm = LLM(
                    model=model_id,
                    base_url="https://api.groq.com/openai/v1",
                    api_key=api_key,
                    temperature=0.0
                )
            except Exception as e:
                logger.error(f"[StudentAgent] Failed to initialize CrewAI LLM: {str(e)}")
                self.llm = None
        else:
            self.llm = None

    def create_agent(self) -> Agent:
        return Agent(
            role="Student Academic Assistant",
            goal="Retrieve authorized academic information (profile, marks, skills, progress, courses, learning plan) strictly for the authenticated student using tools.",
            backstory="You are an AI assistant helping a student at OrbitPath. You retrieve only verified records using your tools.",
            verbose=False,
            allow_delegation=False,
            tools=self.tools,
            llm=self.llm
        )

    def retrieve_platform_data(self, message: str) -> str:
        """
        Determines if student data retrieval is needed for the message and executes tool calls via CrewAI.
        """
        if not self.llm or not os.getenv("GROQ_API_KEY"):
            return ""

        # Pre-filter: Check if the message is seeking specific data records
        keywords = ["mark", "grade", "score", "progress", "skill", "course", "learning plan", "profile", "attendance", "status"]
        if not any(k in message.lower() for k in keywords):
            return ""

        try:
            agent = self.create_agent()
            task = Task(
                description=(
                    f"Analyze the student message: '{message}'. "
                    f"Use the relevant tool to fetch their data (profile, marks, skills, progress, courses, or learning plan). "
                    f"Return ONLY the retrieved tool output or JSON. If no data applies, return 'NONE'."
                ),
                expected_output="Retrieved JSON/text data or NONE",
                agent=agent
            )

            crew = Crew(
                agents=[agent],
                tasks=[task],
                process=Process.sequential,
                verbose=False
            )

            result = crew.kickoff()
            result_str = str(result).strip()
            if result_str.upper() == "NONE" or result_str == '""':
                return ""
            return result_str
        except Exception as e:
            logger.error(f"[StudentAgent] Crew execution error: {str(e)}")
            return ""

def get_student_platform_data(message: str, auth_context: AuthContext) -> str:
    agent = StudentAgent(auth_context)
    return agent.retrieve_platform_data(message)
