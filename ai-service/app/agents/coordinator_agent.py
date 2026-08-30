import os
from typing import Optional
from crewai import Agent, Task, Crew, Process, LLM
from app.tools.coordinator_tools import get_coordinator_tools
from app.services.auth_context_service import AuthContext
from app.utils.logger import logger

class CoordinatorAgent:
    """
    CrewAI Agent responsible for retrieving cohort and student data for coordinators.
    """
    def __init__(self, auth_context: AuthContext):
        self.auth_context = auth_context
        self.tools = get_coordinator_tools(auth_context)
        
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
                logger.error(f"[CoordinatorAgent] Failed to initialize CrewAI LLM: {str(e)}")
                self.llm = None
        else:
            self.llm = None

    def create_agent(self) -> Agent:
        return Agent(
            role="Coordinator Analytics Assistant",
            goal="Retrieve cohort summaries, at-risk students, student details, marks, progress, and support requests for educational coordinators using authorized tools.",
            backstory="You are an administrative AI assistant helping program coordinators monitor cohort performance and student interventions.",
            verbose=False,
            allow_delegation=False,
            tools=self.tools,
            llm=self.llm
        )

    def retrieve_platform_data(self, message: str) -> str:
        """
        Determines if coordinator data retrieval is needed for the message and executes tool calls via CrewAI.
        """
        if not self.llm or not os.getenv("GROQ_API_KEY"):
            return ""

        # Pre-filter: Check if coordinator is asking for cohort or student records
        keywords = ["student", "cohort", "risk", "support", "progress", "mark", "grade", "performance", "summary"]
        if not any(k in message.lower() for k in keywords):
            return ""

        try:
            agent = self.create_agent()
            task = Task(
                description=(
                    f"Analyze the coordinator message: '{message}'. "
                    f"Use the relevant tool to fetch the requested student or cohort data. "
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
            logger.error(f"[CoordinatorAgent] Crew execution error: {str(e)}")
            return ""

def get_coordinator_platform_data(message: str, auth_context: AuthContext) -> str:
    agent = CoordinatorAgent(auth_context)
    return agent.retrieve_platform_data(message)
