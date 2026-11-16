import unittest

from scripts.check_foundation import validate


class ProductionGateTests(unittest.TestCase):
    def verified_config(self):
        return {
            "dummy_data": False,
            "firm_name": "Test Firm",
            "website_url": "https://test.invalid",
            "business_phone": "416-000-0000",
            "business_email": "hello@test.invalid",
            "service_area": ["Toronto"],
            "approvals": dict.fromkeys(
                ("business_details", "content", "privacy", "accounts", "vendors", "recovery", "deployment"), True
            ),
        }

    def test_development_allows_explicit_placeholders(self):
        self.assertEqual(validate({"dummy_data": True}), [])

    def test_production_rejects_missing_configuration(self):
        self.assertTrue(validate({}, production=True))

    def test_switch_alone_cannot_enable_production(self):
        self.assertTrue(validate({"dummy_data": False}, production=True))

    def test_verified_configuration_passes(self):
        self.assertEqual(validate(self.verified_config(), production=True), [])

    def test_notary_requires_separate_verification(self):
        config = self.verified_config()
        config["notary_enabled"] = True
        self.assertTrue(validate(config, production=True))

    def test_placeholder_contact_is_rejected(self):
        config = self.verified_config()
        config["business_email"] = "info@example.com"
        self.assertTrue(validate(config, production=True))
