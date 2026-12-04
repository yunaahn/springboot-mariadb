-- 연속 보호권 (CHAR-05)
ALTER TABLE daily_summaries
    ADD COLUMN shielded TINYINT(1) NOT NULL DEFAULT 0 COMMENT '보호권으로 연속을 지킨 날';

ALTER TABLE user_stats
    ADD COLUMN shield_run_start DATE NULL COMMENT '보호권을 지급한 연속 기록의 시작일' AFTER shield_count,
    ADD COLUMN shield_run_awarded INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '그 기록에서 지급한 개수' AFTER shield_run_start;
