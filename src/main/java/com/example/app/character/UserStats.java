package com.example.app.character;

import jakarta.persistence.*;
import java.time.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.UpdateTimestamp;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "user_stats")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class UserStats {

    @Id
    private Long userId;
    private int currentStreak;
    private int bestStreak;
    private LocalDate lastStreakDate;
    @JdbcTypeCode(SqlTypes.TINYINT)
    private int shieldCount;
    private LocalDate shieldRunStart;
    private int shieldRunAwarded;
    private LocalDate dailyExpDate;
    private int dailyExp;
    @UpdateTimestamp
    private Instant updatedAt;

    public UserStats(Long userId) {
        this.userId = userId;
    }

    public int dailyExpOn(LocalDate date) {
        return date.equals(dailyExpDate) ? dailyExp : 0;
    }

    public void addDailyExp(LocalDate date, int amount) {
        dailyExp = Math.max(0, dailyExpOn(date) + amount);
        dailyExpDate = date;
    }

    public void updateStreak(int current, LocalDate lastDate) {
        currentStreak = current;
        bestStreak = Math.max(bestStreak, current);
        lastStreakDate = lastDate;
    }

    private static final int MAX_SHIELDS = 2;

    public void useShield() {
        shieldCount--;
    }

    public void refundShield() {
        shieldCount = Math.min(MAX_SHIELDS, shieldCount + 1);
    }

    /** 한 연속 기록에서 total개까지 받도록 아직 받지 않은 만큼만 준다. */
    public void awardShields(LocalDate runStart, int total) {
        int awarded = runStart.equals(shieldRunStart) ? shieldRunAwarded : 0;
        shieldCount = Math.min(MAX_SHIELDS, shieldCount + Math.max(0, total - awarded));
        shieldRunStart = runStart;
        shieldRunAwarded = Math.max(total, awarded);
    }
}
