import logging
import re


def redact(value):
    return re.sub(r"([?&]session=)[^&\s\"]+", r"\1[redacted]", value) if isinstance(value, str) else value


class SessionRedactionFilter(logging.Filter):
    """Preserve structured logging arguments for Uvicorn's AccessFormatter."""

    def filter(self, record: logging.LogRecord) -> bool:
        record.msg = redact(record.msg)
        if isinstance(record.args, tuple):
            record.args = tuple(redact(value) for value in record.args)
        elif isinstance(record.args, dict):
            record.args = {key: redact(value) for key, value in record.args.items()}
        return True


def configure_safe_logs():
    for name in ["uvicorn.error", "uvicorn.access"]:
        logger = logging.getLogger(name)
        if not any(isinstance(f, SessionRedactionFilter) for f in logger.filters):
            logger.addFilter(SessionRedactionFilter())
