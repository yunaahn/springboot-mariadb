package com.example.app.intake;

import jakarta.persistence.*;
import java.time.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "daily_summaries")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@IdClass(DailySummaryId.class)
public class DailySummary {

    @Id
    private Long userId;
    @Id
    private LocalDate summaryDate;
    @JdbcTypeCode(SqlTypes.SMALLINT)
    private int scheduledCount;
    @JdbcTypeCode(SqlTypes.SMALLINT)
    private int takenCount;
    @JdbcTypeCode(SqlTypes.SMALLINT)
    private int ontimeCount;
    private boolean shielded;

    public DailySummary(Long userId, LocalDate summaryDate) {
        this.userId = userId;
        this.summaryDate = summaryDate;
    }

    public void update(int scheduled, int taken, int ontime) {
        scheduledCount = scheduled;
        takenCount = taken;
        ontimeCount = ontime;
    }

    /** 일정이 있는데 복용률이 80%에 못 미친 날. */
    public boolean isFailed() {
        return scheduledCount > 0 && takenCount * 100 < scheduledCount * 80;
    }

    public void setShielded(boolean shielded) {
        this.shielded = shielded;
    }
}
