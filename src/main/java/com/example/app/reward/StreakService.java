package com.example.app.reward;

import com.example.app.intake.DailySummaryRepository;
import java.time.LocalDate;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** 일별 집계로 스트릭을 계산한다. 일정이 없거나 보호된 날은 건너뛰고, 오늘은 달성했을 때만 센다. */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class StreakService {

    private static final LocalDate BEGINNING = LocalDate.of(2000, 1, 1);
    private static final int COMEBACK_MISSED_DAYS = 3;

    private final DailySummaryRepository summaries;

    /** start·last는 length가 0이면 null. */
    public record Run(int length, LocalDate start, LocalDate last) {
    }

    public Run run(Long userId, LocalDate today) {
        return run(userId, today, today);
    }

    /** before 전날까지로 확정된 스트릭. */
    public Run settledRun(Long userId, LocalDate before) {
        return run(userId, before, before.minusDays(1));
    }

    /** 일정이 있던 날을 3일 이상 하나도 챙기지 않았는지. 오늘은 보지 않는다. */
    public boolean isComeback(Long userId, LocalDate today) {
        return summaries.findLastActive(userId, today)
                .map(last -> summaries.countScheduledDays(userId, last, today) >= COMEBACK_MISSED_DAYS)
                .orElse(false);
    }

    private Run run(Long userId, LocalDate failuresBefore, LocalDate until) {
        LocalDate lastFailure = summaries.findLastFailure(userId, failuresBefore).orElse(BEGINNING);
        DailySummaryRepository.Successes s = summaries.countSuccesses(userId, lastFailure, until);
        return new Run((int) s.getDayCount(), s.getFirstDate(), s.getLastDate());
    }
}
