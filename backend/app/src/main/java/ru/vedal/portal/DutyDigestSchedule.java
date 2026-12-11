package ru.vedal.portal;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import ru.vedal.portal.chat.DutyRoster;
import ru.vedal.portal.notifications.Mailer;

@Component
@ConditionalOnProperty(name = "vedal.notifications.duty-digest-enabled", havingValue = "true")
public class DutyDigestSchedule {
    private final DutyRoster roster;
    private final Mailer mailer;
    private final JdbcTemplate jdbc;
    private final String recipient;
    private final String portalUrl;

    public DutyDigestSchedule(DutyRoster roster, Mailer mailer, JdbcTemplate jdbc,
                              @Value("${vedal.notifications.duty-digest-to:}") String recipient,
                              @Value("${vedal.notifications.portal-url}") String portalUrl) {
        this.roster = roster;
        this.mailer = mailer;
        this.jdbc = jdbc;
        this.recipient = recipient.strip();
        this.portalUrl = portalUrl;
        if (!this.recipient.matches("[^\\s<>,;@]+@[^\\s<>,;@]+\\.[^\\s<>,;@]+")) {
            throw new IllegalArgumentException("VEDAL_DUTY_DIGEST_TO must contain one email address");
        }
    }

    @Transactional
    @Scheduled(cron = "0 0 9 * * *", zone = "Europe/Moscow")
    public void run() {
        var duty = roster.onDutyToday();
        long waiting = jdbc.queryForObject("""
                select count(*) from conversation where erased_at is null and status = 'waiting'
                """, Long.class);
        mailer.queueDutyDigest(duty.date(), recipient, portalUrl, duty.login(), duty.atDesk(),
                duty.staffOnline(), duty.workingHours(), duty.alarm(), waiting);
    }
}
