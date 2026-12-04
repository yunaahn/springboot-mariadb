package com.example.app.reward;

import com.example.app.character.UserStats;
import com.example.app.character.UserStatsRepository;
import com.example.app.intake.DailySummary;
import com.example.app.intake.DailySummaryId;
import com.example.app.intake.DailySummaryRepository;
import java.time.LocalDate;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** 연속 보호권. 연속 7일마다 1개(최대 2개) 받고, 어제를 놓치면 자동으로 쓴다. 사용자 잠금을 잡은 뒤 호출해야 한다. */
@Service
@RequiredArgsConstructor
@Transactional
public class ShieldService {

    private static final int DAYS_PER_SHIELD = 7;

    private final DailySummaryRepository summaries;
    private final UserStatsRepository stats;
    private final StreakService streaks;

    /** 어제까지의 기록을 정산한다. 여러 번 호출해도 결과가 같다. */
    public void settle(Long userId, LocalDate today) {
        LocalDate yesterday = today.minusDays(1);
        UserStats s = stats.findById(userId).orElseGet(() -> stats.save(new UserStats(userId)));
        DailySummary day = find(userId, yesterday);
        if (day != null && day.isFailed() && !day.isShielded() && s.getShieldCount() > 0
                && streaks.settledRun(userId, yesterday).length() > 0) {
            day.setShielded(true);
            s.useShield();
        }
        // 어제까지의 달성은 취소할 수 없으므로 여기서 준 보호권은 회수할 일이 없다.
        StreakService.Run run = streaks.settledRun(userId, today);
        if (run.length() > 0) {
            s.awardShields(run.start(), run.length() / DAYS_PER_SHIELD);
        }
    }

    /** 보호권을 쓴 어제를 소급 체크로 달성하면 보호권을 돌려준다. */
    public void refund(Long userId, LocalDate today) {
        DailySummary day = find(userId, today.minusDays(1));
        if (day != null && day.isShielded() && !day.isFailed()) {
            day.setShielded(false);
            stats.findById(userId).ifPresent(UserStats::refundShield);
        }
    }

    @Transactional(readOnly = true)
    public boolean usedYesterday(Long userId, LocalDate today) {
        DailySummary day = find(userId, today.minusDays(1));
        return day != null && day.isShielded();
    }

    private DailySummary find(Long userId, LocalDate date) {
        return summaries.findById(new DailySummaryId(userId, date)).orElse(null);
    }
}
