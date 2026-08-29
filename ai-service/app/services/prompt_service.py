"""
Prompt Service

Future Responsibilities:
- Assemble dynamic prompts by loading system personas, contextual history, and role-specific rules.
- Format student-specific and coordinator-specific prompts with real-time metadata.
- Inject dynamic tool definitions and RAG context into prompts before sending to LLM.
"""


class PromptService:
    """
    Placeholder service class for dynamic prompt engineering and construction.
    Logic will be implemented in subsequent phases.
    """

    def __init__(self):
        pass

    def build_student_prompt(self, user_context: dict) -> str:
        """
        Future implementation: Build system and user prompt tailored for students.
        """
        raise NotImplementedError("PromptService logic will be implemented in future phases.")

    def build_coordinator_prompt(self, user_context: dict) -> str:
        """
        Future implementation: Build system and user prompt tailored for coordinators.
        """
        raise NotImplementedError("PromptService logic will be implemented in future phases.")
