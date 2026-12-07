
import sqlite3
from pathlib import Path

DATABASE_PATH = Path(__file__).parent / "examgenius.db"


def get_connection():
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    return connection


def add_column_if_missing(connection, table, column, definition):
    """Safely add a column to an existing SQLite table."""
    existing_columns = {
        row["name"]
        for row in connection.execute(
            f"PRAGMA table_info({table})"
        ).fetchall()
    }

    if column not in existing_columns:
        connection.execute(
            f"ALTER TABLE {table} ADD COLUMN {column} {definition}"
        )


def initialize_database():
    connection = get_connection()

    try:
        # --------------------------------------------------
        # EXISTING EXAMGENIUS TABLES
        # --------------------------------------------------

        connection.execute("""
            CREATE TABLE IF NOT EXISTS materials (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                original_filename TEXT NOT NULL,
                saved_filename TEXT NOT NULL UNIQUE,
                file_type TEXT NOT NULL,
                file_size INTEGER NOT NULL,
                page_count INTEGER,
                extracted_characters INTEGER NOT NULL,
                extracted_text TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'ready',
                uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                owner_user_id TEXT
            )
        """)

        connection.execute("""
            CREATE TABLE IF NOT EXISTS exams (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                subject TEXT NOT NULL,
                topic TEXT,
                question_type TEXT,
                difficulty TEXT,
                total_marks INTEGER NOT NULL,
                question_count INTEGER NOT NULL,
                duration_minutes INTEGER NOT NULL,
                content TEXT NOT NULL,
                quality_report TEXT,
                status TEXT NOT NULL DEFAULT 'draft',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                owner_user_id TEXT
            )
        """)

        connection.execute("""
            CREATE TABLE IF NOT EXISTS questions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                question_text TEXT NOT NULL,
                subject TEXT NOT NULL,
                topic TEXT,
                question_type TEXT NOT NULL,
                difficulty TEXT DEFAULT 'Medium',
                marks INTEGER NOT NULL DEFAULT 1,
                answer TEXT,
                explanation TEXT,
                status TEXT NOT NULL DEFAULT 'draft',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                owner_user_id TEXT
            )
        """)

        connection.execute("""
            CREATE TABLE IF NOT EXISTS exam_sets (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                exam_id INTEGER NOT NULL,
                set_name TEXT NOT NULL,
                content TEXT NOT NULL,
                quality_report TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                UNIQUE (exam_id, set_name),
                FOREIGN KEY (exam_id) REFERENCES exams(id)
            )
        """)

        connection.execute("""
            CREATE TABLE IF NOT EXISTS exam_attempts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                exam_id INTEGER NOT NULL,
                student_name TEXT NOT NULL,
                answers_json TEXT NOT NULL,
                obtained_marks REAL DEFAULT 0,
                evaluation_json TEXT,
                teacher_status TEXT NOT NULL DEFAULT 'pending',
                submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                student_user_id TEXT,
                FOREIGN KEY (exam_id) REFERENCES exams(id)
            )
        """)

        # --------------------------------------------------
        # CAMPUS ANNOUNCEMENTS
        # --------------------------------------------------

        connection.execute("""
            CREATE TABLE IF NOT EXISTS campus_announcements (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                content TEXT NOT NULL,
                category TEXT NOT NULL DEFAULT 'general',
                priority TEXT NOT NULL DEFAULT 'normal',
                target_audience TEXT NOT NULL DEFAULT 'all',
                author_user_id TEXT NOT NULL,
                author_name TEXT,
                status TEXT NOT NULL DEFAULT 'published',
                expires_at TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        # --------------------------------------------------
        # CAMPUS CLUBS
        # --------------------------------------------------

        connection.execute("""
            CREATE TABLE IF NOT EXISTS campus_clubs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                description TEXT,
                category TEXT DEFAULT 'general',
                faculty_advisor_id TEXT,
                created_by_user_id TEXT NOT NULL,
                created_by_name TEXT,
                status TEXT NOT NULL DEFAULT 'active',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        connection.execute("""
            CREATE TABLE IF NOT EXISTS club_memberships (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                club_id INTEGER NOT NULL,
                student_user_id TEXT NOT NULL,
                student_name TEXT NOT NULL,
                joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                status TEXT NOT NULL DEFAULT 'active',
                UNIQUE (club_id, student_user_id),
                FOREIGN KEY (club_id)
                    REFERENCES campus_clubs(id)
                    ON DELETE CASCADE
            )
        """)

        # --------------------------------------------------
        # CAMPUS EVENTS
        # --------------------------------------------------

        connection.execute("""
            CREATE TABLE IF NOT EXISTS campus_events (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                description TEXT,
                event_type TEXT DEFAULT 'general',
                venue TEXT,
                starts_at TEXT NOT NULL,
                ends_at TEXT,
                organizer_user_id TEXT NOT NULL,
                organizer_name TEXT,
                capacity INTEGER,
                registration_deadline TEXT,
                status TEXT NOT NULL DEFAULT 'published',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        connection.execute("""
            CREATE TABLE IF NOT EXISTS event_registrations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                event_id INTEGER NOT NULL,
                student_user_id TEXT NOT NULL,
                student_name TEXT NOT NULL,
                registered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                status TEXT NOT NULL DEFAULT 'registered',
                UNIQUE (event_id, student_user_id),
                FOREIGN KEY (event_id)
                    REFERENCES campus_events(id)
                    ON DELETE CASCADE
            )
        """)

        # --------------------------------------------------
        # STUDENT–TEACHER COMMUNICATION
        # --------------------------------------------------

        connection.execute("""
            CREATE TABLE IF NOT EXISTS campus_messages (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                sender_user_id TEXT NOT NULL,
                sender_name TEXT NOT NULL,
                sender_role TEXT NOT NULL,
                recipient_user_id TEXT NOT NULL,
                recipient_name TEXT NOT NULL,
                subject TEXT NOT NULL,
                message TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'sent',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                read_at TIMESTAMP
            )
        """)

        # --------------------------------------------------
        # ACADEMIC CALENDAR
        # --------------------------------------------------

        connection.execute("""
            CREATE TABLE IF NOT EXISTS academic_calendar_items (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                description TEXT,
                category TEXT NOT NULL DEFAULT 'academic',
                starts_at TEXT NOT NULL,
                ends_at TEXT,
                target_audience TEXT NOT NULL DEFAULT 'all',
                created_by_user_id TEXT NOT NULL,
                created_by_name TEXT,
                status TEXT NOT NULL DEFAULT 'published',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        # --------------------------------------------------
        # SAFE MIGRATIONS FOR EXISTING DATABASES
        # --------------------------------------------------

        add_column_if_missing(
            connection, "materials", "owner_user_id", "TEXT"
        )
        add_column_if_missing(
            connection, "exams", "owner_user_id", "TEXT"
        )
        add_column_if_missing(
            connection, "questions", "owner_user_id", "TEXT"
        )
        add_column_if_missing(
            connection, "exam_attempts", "student_user_id", "TEXT"
        )

        # --------------------------------------------------
        # PERFORMANCE INDEXES
        # --------------------------------------------------

        indexes = [
            """
            CREATE INDEX IF NOT EXISTS idx_materials_owner
            ON materials(owner_user_id)
            """,
            """
            CREATE INDEX IF NOT EXISTS idx_exams_owner
            ON exams(owner_user_id)
            """,
            """
            CREATE INDEX IF NOT EXISTS idx_questions_owner
            ON questions(owner_user_id)
            """,
            """
            CREATE INDEX IF NOT EXISTS idx_attempts_student
            ON exam_attempts(student_user_id)
            """,
            """
            CREATE INDEX IF NOT EXISTS idx_attempts_exam
            ON exam_attempts(exam_id)
            """,
            """
            CREATE INDEX IF NOT EXISTS idx_announcements_status
            ON campus_announcements(status, created_at)
            """,
            """
            CREATE INDEX IF NOT EXISTS idx_events_date
            ON campus_events(starts_at, status)
            """,
            """
            CREATE INDEX IF NOT EXISTS idx_event_registrations
            ON event_registrations(event_id, student_user_id)
            """,
            """
            CREATE INDEX IF NOT EXISTS idx_club_memberships
            ON club_memberships(club_id, student_user_id)
            """,
            """
            CREATE INDEX IF NOT EXISTS idx_messages_sender
            ON campus_messages(sender_user_id, created_at)
            """,
            """
            CREATE INDEX IF NOT EXISTS idx_messages_recipient
            ON campus_messages(recipient_user_id, created_at)
            """,
            """
            CREATE INDEX IF NOT EXISTS idx_calendar_date
            ON academic_calendar_items(starts_at, status)
            """,
        ]

        for index_sql in indexes:
            connection.execute(index_sql)

        connection.commit()

    except Exception:
        connection.rollback()
        raise

    finally:
        connection.close()


if __name__ == "__main__":
    initialize_database()
    print("ExamGenius AI database initialized successfully!")
