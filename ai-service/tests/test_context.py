"""
Unit Tests for Context Service and Formatting.

Coverage:
1. Formatting valid trusted backend context dictionaries into system prompt blocks
2. Handling None or empty context dictionaries (returns empty string)
3. Handling nested dictionaries, lists, and numbers safely
4. Verifying anti-hallucination instruction header and footer in formatted context
5. Class wrapper ContextService.format consistency
"""

from app.services.context_service import format_user_context, ContextService


def test_format_valid_context():
    """Verify that a valid context dictionary is formatted into a trusted block."""
    context = {
        "goal": "backend developer",
        "skills": {
            "python": "beginner",
            "sql": "beginner"
        }
    }
    formatted = format_user_context(context)

    assert "Trusted Backend Context:" in formatted
    assert '"goal": "backend developer"' in formatted
    assert '"python": "beginner"' in formatted
    assert '"sql": "beginner"' in formatted
    assert "Do not infer, assume, or fabricate additional user data." in formatted


def test_format_empty_and_none_context():
    """Verify that None, empty dicts, or empty payloads produce an empty string."""
    assert format_user_context(None) == ""
    assert format_user_context({}) == ""
    assert format_user_context([]) == ""  # type: ignore


def test_format_complex_nested_context():
    """Verify that complex nested structures with arrays and numbers serialize safely."""
    context = {
        "user_profile": {
            "id": "student_001",
            "enrolled": True,
            "credits": 24
        },
        "target_skills": ["FastAPI", "PostgreSQL", "Docker"]
    }
    formatted = format_user_context(context)

    assert "Trusted Backend Context:" in formatted
    assert '"credits": 24' in formatted
    assert '"FastAPI"' in formatted
    assert '"Docker"' in formatted


def test_context_service_class_wrapper():
    """Verify that ContextService.format produces identical results."""
    context = {"goal": "frontend developer"}
    assert ContextService.format(context) == format_user_context(context)
