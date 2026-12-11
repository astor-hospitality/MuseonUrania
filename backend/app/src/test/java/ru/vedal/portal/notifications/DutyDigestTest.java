package ru.vedal.portal.notifications;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.ApplicationContext;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import ru.vedal.portal.DutyDigestSchedule;
import ru.vedal.portal.PostgresTestBase;
import ru.vedal.portal.chat.DutyRoster;

import java.time.LocalDate;
import java.util.UUID;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;

class DutyDigestTest extends PostgresTestBase {
    @Autowired Mailer mailer;
    @Autowired JdbcTemplate jdbc;
    @Autowired ApplicationContext context;

    @Test void reportsDutyAndWaitingCountOnceWithoutVisitorText() throws Exception {
        var date = LocalDate.of(2035, 1, 21);
        var roster = mock(DutyRoster.class);
        when(roster.onDutyToday()).thenReturn(new DutyRoster.OnDuty(
                date, "operator", "Private shift note", false, true, true));
        jdbc.update("""
                insert into conversation(id, visitor_key, language, status, board_summary)
                values (?, ?, 'ru', 'waiting', 'Private visitor text')
                """, UUID.randomUUID(), UUID.randomUUID().toString());
        var digest = new DutyDigestSchedule(roster, mailer, jdbc, "duty@example.test", "https://example.test");
        digest.run();
        digest.run();

        var row = jdbc.queryForMap("select template, to_address, body, status from outbound_mail where dedup_key = ?",
                "duty-digest:" + date);
        assertThat(row).containsEntry("to_address", "duty@example.test")
                .containsEntry("template", "DUTY_DIGEST").containsEntry("status", "queued");
        assertThat((String) row.get("body")).contains("operator", "Расхождение с графиком: да", "/admin/chats/")
                .doesNotContain("Private visitor text", "Private shift note");
        var schedule = DutyDigestSchedule.class.getMethod("run").getAnnotation(Scheduled.class);
        assertThat(schedule.cron()).isEqualTo("0 0 9 * * *");
        assertThat(schedule.zone()).isEqualTo("Europe/Moscow");
        assertThat(context.getBeansOfType(DutyDigestSchedule.class)).isEmpty();
    }
}
