package ru.vedal.portal.iam;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;
import ru.vedal.portal.PostgresTestBase;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class LocalAdminCsrfTest extends PostgresTestBase {
    @Autowired WebApplicationContext context;

    @Test void localAdminWriteRequiresCsrfToken() throws Exception {
        var mvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
        var endpoint = "/api/admin/v1/knowledge/reindex";
        mvc.perform(post(endpoint).with(user("production").roles("PORTAL_PRODUCTION")))
                .andExpect(status().isForbidden());
        mvc.perform(post(endpoint).with(user("production").roles("PORTAL_PRODUCTION")).with(csrf()))
                .andExpect(status().isConflict());
    }
}
