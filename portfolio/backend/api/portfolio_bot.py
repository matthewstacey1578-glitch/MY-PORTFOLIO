import re
from dataclasses import dataclass
from difflib import SequenceMatcher


@dataclass(frozen=True)
class MatthewProfile:
    name: str = 'Matthew Stacey'
    role: str = 'Software Engineer and Full-Stack Developer'
    email: str = 'matthewstacey1578@gmail.com'
    languages: tuple[str, ...] = (
        'JavaScript',
        'TypeScript',
        'Python',
        'PHP',
        'HTML5',
        'CSS3',
    )
    frameworks: tuple[str, ...] = (
        'React',
        'Node.js',
        'Next.js',
        'Express',
        'Tailwind CSS',
    )
    databases_infrastructure: tuple[str, ...] = (
        'PostgreSQL',
        'MongoDB',
        'MySQL',
        'Docker',
        'AWS S3',
        'AWS EC2',
        'Git and GitHub',
    )
    philosophy: str = (
        'He prioritizes modular, clean, and maintainable code, strong database '
        'indexing, strict TypeScript type safety, and secure API design.'
    )
    goals: str = (
        'Matthew is focused on mastering system architecture, optimizing database '
        'performance, and progressing toward a Senior Infrastructure or Full-Stack role.'
    )


PROFILE = MatthewProfile()

PROJECTS = (
    'an Enterprise API Gateway for authentication, rate limiting, routing, and service visibility',
    'a real-time analytics platform built around event-driven data processing',
    'a distributed task scheduler for fault-tolerant background workloads',
    'a shared microservices framework for communication, observability, and deployment standards',
)

INTENT_TERMS = {
    'capabilities': (
        'capability', 'capabilities', 'software engineer', 'developer',
        'what can matthew do', 'what does matthew do', 'build', 'develop',
    ),
    'skills': (
        'skill', 'skills', 'tech stack', 'technology', 'technologies',
        'language', 'languages',
    ),
    'backend': (
        'backend', 'back end', 'server side', 'server-side',
        'backend language', 'backend languages',
    ),
    'projects': (
        'project', 'projects', 'portfolio', 'built', 'created', 'systems',
    ),
    'database': (
        'database', 'databases', 'db', 'postgres', 'postgresql', 'mongodb',
        'mysql', 'redis', 'data store',
    ),
    'infrastructure': (
        'infrastructure', 'devops', 'cloud', 'aws', 'docker', 'deployment',
        'hosting',
    ),
    'contact': (
        'contact', 'email', 'hire', 'reach', 'collaborate', 'work together',
    ),
    'career': (
        'career', 'goals', 'future', 'next role', 'ambition',
    ),
    'philosophy': (
        'philosophy', 'approach', 'clean code', 'engineering practice',
        'maintainable',
    ),
    'teamwork': (
        'team', 'teamwork', 'disagreement', 'conflict', 'collaboration',
    ),
    'technical_debt': (
        'technical debt', 'code debt', 'legacy code', 'refactor',
    ),
    'resume': (
        'resume', 'cv', 'curriculum vitae',
    ),
}

TYPO_ALIASES = {
    'softaware': 'software',
    'sofware': 'software',
    'softwere': 'software',
    'engeneer': 'engineer',
    'enginer': 'engineer',
    'databse': 'database',
    'datbase': 'database',
    'projet': 'project',
    'experiance': 'experience',
    'framwork': 'framework',
    'teck': 'tech',
}


def _normalize(message: str) -> str:
    normalized = re.sub(r'\s+', ' ', message.lower().strip())
    words = normalized.split()
    return ' '.join(TYPO_ALIASES.get(word, word) for word in words)


def _contains_phrase(message: str, phrases: tuple[str, ...]) -> bool:
    return any(phrase in message for phrase in phrases)


def _contains_word(message: str, words: tuple[str, ...]) -> bool:
    return any(re.search(rf'\b{re.escape(word)}\b', message) for word in words)


def _recent_context(history: list[dict] | None) -> str:
    if not history:
        return ''
    return ' '.join(
        str(item.get('content', ''))
        for item in history[-4:]
        if item.get('role') in {'user', 'assistant'}
    ).lower()


def _term_score(message: str, term: str) -> float:
    if term in message:
        return 1.0

    message_words = re.findall(r'[a-z0-9+#.-]+', message)
    term_words = term.split()
    if len(term_words) == 1:
        return max(
            (SequenceMatcher(None, word, term).ratio() for word in message_words),
            default=0.0,
        )

    window_size = len(term_words)
    windows = (
        ' '.join(message_words[index:index + window_size])
        for index in range(max(1, len(message_words) - window_size + 1))
    )
    return max(
        (SequenceMatcher(None, window, term).ratio() for window in windows),
        default=0.0,
    )


def _detect_intent(message: str, history: list[dict] | None = None) -> tuple[str | None, float]:
    scores = {
        intent: max(_term_score(message, term) for term in terms)
        for intent, terms in INTENT_TERMS.items()
    }

    context = _recent_context(history)
    if context and len(message.split()) <= 8:
        for intent, terms in INTENT_TERMS.items():
            if any(term in context for term in terms):
                scores[intent] += 0.35

    specific_phrases = {
        'technical_debt': ('technical debt', 'code debt', 'legacy code'),
        'capabilities': ('what can matthew do', 'what does matthew do', 'software engineer'),
        'database': ('best database', 'best db', 'which database', 'what database'),
        'skills': ('what tech', 'which tech', 'tech stack', 'technical skills'),
        'backend': ('backend language', 'backend languages', 'server-side language'),
    }
    for intent, phrases in specific_phrases.items():
        if any(phrase in message for phrase in phrases):
            priority_score = 1.65 if intent == 'backend' else 1.6 if intent == 'skills' else 1.5
            scores[intent] = max(scores[intent], priority_score)

    intent, score = max(scores.items(), key=lambda item: item[1])
    return (intent, min(score, 1.0)) if score >= 0.72 else (None, score)


def _project_advice(input_text: str) -> str:
    if _contains_phrase(input_text, ('idea', 'app', 'application', 'platform', 'system')):
        return (
            'Matthew would first clarify the users, core problem, required workflows, '
            'data sensitivity, expected traffic, budget, and delivery timeline. From there, '
            'he would define a small MVP, choose the simplest suitable architecture, model '
            'the data, secure the API, add tests and observability, then iterate using real feedback.'
        )
    return (
        'Matthew can help turn a product requirement into an implementation plan covering '
        'scope, architecture, database design, API contracts, security, deployment, and testing.'
    )


def _comparison_answer(input_text: str) -> str | None:
    comparisons = (
        ('react', 'next.js', (
            'React is the UI library; Next.js is a React framework with routing, server rendering, '
            'API capabilities, and deployment conventions. Matthew would choose plain React for a '
            'client-side application with a separate backend, and Next.js when SEO, server rendering, '
            'or a unified full-stack React architecture matters.'
        )),
        ('mongodb', 'postgresql', (
            'PostgreSQL is usually the stronger default for relationships, transactions, reporting, '
            'and strict integrity. MongoDB fits document-oriented data with flexible structures. '
            'Matthew would decide from query patterns and consistency requirements, not popularity.'
        )),
        ('mysql', 'postgresql', (
            'Both are reliable relational databases. PostgreSQL offers richer SQL, JSON, indexing, '
            'and extension capabilities; MySQL is a strong choice when the existing platform or team '
            'already standardizes on it.'
        )),
        ('python', 'node.js', (
            'Python is excellent for data, automation, AI, and clear backend development. Node.js is '
            'strong for TypeScript teams, real-time I/O, and shared web tooling. Matthew would choose '
            'based on workload, libraries, team expertise, and operational requirements.'
        )),
    )
    for first, second, answer in comparisons:
        if first in input_text and second in input_text:
            return answer
    return None


def _database_recommendation(input_text: str) -> str:
    if _contains_phrase(input_text, ('analytics', 'reporting', 'complex queries', 'relational', 'transactions')):
        return (
            'For relational data, transactions, reporting, and complex queries, Matthew would '
            'usually recommend PostgreSQL. It has strong indexing, SQL features, reliability, '
            'and extension support, making it the best default for many production applications.'
        )
    if _contains_phrase(input_text, ('document', 'flexible schema', 'rapid prototype', 'content catalog')):
        return (
            'For document-shaped data with a genuinely flexible schema, MongoDB can be a good '
            'choice. Matthew would still validate access patterns first, because flexible schemas '
            'can become difficult to govern as a product grows.'
        )
    if _contains_phrase(input_text, ('cache', 'session', 'queue', 'rate limit', 'real-time counter')):
        return (
            'For caching, sessions, rate limiting, queues, and fast counters, Redis is the best fit. '
            'It normally complements a durable primary database rather than replacing one.'
        )
    if _contains_phrase(input_text, ('mysql', 'wordpress', 'shared hosting')):
        return (
            'MySQL is a dependable choice for common web workloads, especially when the hosting '
            'platform or existing ecosystem already standardizes on it.'
        )
    return (
        'There is no single best database for every system. Matthew would usually choose PostgreSQL '
        'as the production default because it handles relational data, transactions, indexing, JSON, '
        'and complex queries well. He would use MongoDB for document-oriented workloads, Redis for '
        'caching and ephemeral data, and MySQL when the surrounding platform favors it. The decision '
        'should follow data shape, query patterns, consistency needs, scale, and team experience.'
    )


def portfolio_bot(message: str, history: list[dict] | None = None) -> str:
    """Return a grounded portfolio answer without requiring an external AI provider."""
    input_text = _normalize(message)
    context = _recent_context(history)
    intent, confidence = _detect_intent(input_text, history)

    if not input_text:
        return "Please enter a question about Matthew's work, skills, projects, or availability."

    if _contains_word(input_text, ('hello', 'hi', 'hey')) or input_text in {'good morning', 'good afternoon'}:
        return (
            f"Hello! I'm {PROFILE.name}'s portfolio assistant. Ask me about his skills, "
            'projects, engineering approach, career goals, resume, or how to contact him. '
            'You can also ask me to save an idea for Matthew to review.'
        )

    comparison = _comparison_answer(input_text)
    if comparison:
        return comparison

    if _contains_phrase(
        input_text,
        ('i have an app idea', 'i have a project idea', 'how would he build', 'how would matthew build'),
    ):
        return _project_advice(input_text)

    if intent == 'resume':
        return (
            "Matthew's downloadable CV has not been added to the portfolio yet. "
            f'For a current copy, contact him at {PROFILE.email}. I can also summarize '
            'his skills, projects, and engineering focus here.'
        )

    if intent == 'technical_debt':
        return (
            'Matthew treats technical debt as planned engineering work. He advocates '
            'reserving roughly 15-20% of suitable sprint capacity for refactoring, '
            'dependency updates, tests, and high-impact maintenance.'
        )

    if intent == 'teamwork':
        return (
            'Matthew handles technical disagreements by clarifying constraints and using '
            'data, benchmarks, and small proof-of-concept implementations to compare '
            'performance, complexity, maintainability, and delivery risk.'
        )

    if intent == 'contact':
        return (
            f'You can contact {PROFILE.name} at {PROFILE.email}, or use the contact form '
            'on this portfolio. He is open to discussing full-stack, backend, infrastructure, '
            'and responsible AI opportunities.'
        )

    if intent == 'career':
        return PROFILE.goals

    if intent == 'philosophy':
        return PROFILE.philosophy

    if (
        (
            intent == 'database'
            or (
                'database' in context
                and _contains_word(input_text, ('best', 'choose', 'recommend', 'one'))
            )
        )
        and (
            _contains_phrase(input_text, ('best db', 'best database', 'which database', 'what database', 'choose a database'))
        or _contains_word(input_text, ('postgresql', 'postgres', 'mongodb', 'mysql', 'redis'))
        or (_contains_word(input_text, ('best', 'choose', 'recommend')) and 'database' in context)
        or ('database' in context and _contains_word(input_text, ('one',)))
        )
    ):
        return _database_recommendation(input_text)

    if intent in {'database', 'infrastructure'}:
        return (
            'For databases and infrastructure, Matthew works with '
            f"{', '.join(PROFILE.databases_infrastructure)}. His focus includes indexing, "
            'query performance, reliable deployment, and production observability.'
        )

    if _contains_phrase(input_text, ('frontend', 'front end', 'framework', 'frameworks', 'react', 'next.js', 'node.js')):
        return (
            f"Matthew's main frameworks and application tools include "
            f"{', '.join(PROFILE.frameworks)}. He uses TypeScript across the stack "
            'to improve correctness and maintainability.'
        )

    if intent == 'backend':
        return (
            'For backend development, Matthew is most likely to use JavaScript or TypeScript '
            'with Node.js and Express, Python for APIs, automation, data, or AI-oriented services, '
            'and PHP where the project or hosting environment calls for it. For a new web API, '
            'TypeScript with Node.js is a strong default; Python is especially suitable when the '
            'project includes data processing or machine learning.'
        )

    if intent == 'skills':
        return (
            f"Matthew works with {', '.join(PROFILE.languages)}. His main frameworks are "
            f"{', '.join(PROFILE.frameworks)}, and his database and infrastructure toolkit "
            f"includes {', '.join(PROFILE.databases_infrastructure)}."
        )

    if intent == 'projects':
        return f"Matthew's selected work includes {', '.join(PROJECTS[:-1])}, and {PROJECTS[-1]}."

    if _contains_phrase(input_text, ('experience', 'background', 'work history', 'professional experience')):
        return (
            f'{PROFILE.name} is a {PROFILE.role} focused on production-ready web platforms, '
            'backend services, database performance, infrastructure, and responsible AI systems.'
        )

    if intent == 'capabilities':
        return (
            'As a software engineer, Matthew can design and build full-stack web applications, '
            'secure REST APIs, backend services, database schemas, authentication flows, and cloud '
            'deployments. He works across React and Next.js interfaces, Node.js and Python services, '
            'PostgreSQL, MongoDB, and MySQL data layers, Docker-based delivery, AWS infrastructure, '
            'performance optimization, and production debugging.'
        )

    if _contains_phrase(input_text, ('who is', 'who are', 'tell me about', 'about matthew')) or input_text == 'about':
        return f'{PROFILE.name} is a {PROFILE.role}. {PROFILE.philosophy}'

    if _contains_word(input_text, ('help', 'options', 'commands')):
        return (
            'Try asking: "What is his tech stack?", "Tell me about his projects", '
            '"How does he handle technical debt?", "What are his career goals?", '
            '"How can I contact him?", or "Save this idea for Sarah: ...".'
        )

    if confidence >= 0.58:
        return (
            'I think you may be asking about '
            f'{intent or "Matthew\'s work"}, but I need a little more detail. '
            'Are you asking for his experience, a technology recommendation, '
            'a project plan, or something you want me to save for review?'
        )

    return (
        f"I'm {PROFILE.name}'s portfolio assistant. I can answer questions about his "
        'skills, projects, experience, databases and infrastructure, engineering philosophy, '
        'teamwork, technical debt, career goals, resume, or contact details. I can also save '
        'structured ideas for Matthew to review.'
    )
