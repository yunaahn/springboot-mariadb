package com.example.app.character;

import com.example.app.character.CharacterDtos.ActiveResponse;
import com.example.app.character.CharacterDtos.CharacterResponse;
import com.example.app.character.CharacterDtos.CreateRequest;
import com.example.app.character.CharacterDtos.StreakResponse;
import com.example.app.common.ApiException;
import com.example.app.intake.IntakeLog;
import com.example.app.intake.IntakePlanner;
import com.example.app.reward.ShieldService;
import com.example.app.reward.StreakService;
import com.example.app.user.User;
import com.example.app.user.UserRepository;
import java.time.LocalDate;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class CharacterService {

    private final UserRepository users;
    private final GameCharacterRepository characters;
    private final UserStatsRepository stats;
    private final StreakService streaks;
    private final ShieldService shields;
    private final IntakePlanner planner;

    public ActiveResponse active(Long userId) {
        User user = users.findForUpdate(userId).orElseThrow(ApiException::unauthorized);
        LocalDate today = planner.today(user);
        shields.settle(userId, today);
        int current = streaks.run(userId, today).length();
        UserStats s = stats.findById(userId).orElseThrow();
        boolean takenToday = planner.logsOn(user, today).stream().anyMatch(IntakeLog::isTaken);
        return new ActiveResponse(
                characters.findByUserIdAndActiveMarker(userId, 1).map(CharacterResponse::of).orElse(null),
                new StreakResponse(current, Math.max(s.getBestStreak(), current), s.getShieldCount(),
                        shields.usedYesterday(userId, today)),
                !takenToday && streaks.isComeback(userId, today));
    }

    /** 도감: 완전체가 된 캐릭터. */
    @Transactional(readOnly = true)
    public List<CharacterResponse> completed(Long userId) {
        return characters.findByUserIdAndCompletedAtIsNotNullOrderByIdDesc(userId).stream()
                .map(CharacterResponse::of).toList();
    }

    public CharacterResponse create(Long userId, CreateRequest request) {
        users.findForUpdate(userId).orElseThrow(ApiException::unauthorized);
        if (characters.findByUserIdAndActiveMarker(userId, 1).isPresent()) {
            throw new ApiException(HttpStatus.CONFLICT, "ALREADY_PROCESSED", "이미 키우고 있는 캐릭터가 있어요.");
        }
        return CharacterResponse.of(characters.save(
                new GameCharacter(userId, request.speciesCode().name(), request.name().strip())));
    }
}
