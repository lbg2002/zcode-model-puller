import unittest

import zcode_sync


class ZcodeSyncReasoningTests(unittest.TestCase):
    def test_parse_reasoning_levels(self):
        self.assertEqual(
            zcode_sync.parse_reasoning_levels("none, low, medium, high, xhigh"),
            ["none", "low", "medium", "high", "xhigh"],
        )
        self.assertEqual(
            zcode_sync.parse_reasoning_levels("Low, Medium, low"),
            ["low", "medium"],
        )
        self.assertIsNone(zcode_sync.parse_reasoning_levels(" , , "))
        with self.assertRaises(ValueError):
            zcode_sync.parse_reasoning_levels("bad!char")

    def test_add_models_strips_disabled_template_and_applies_reasoning_disjointly(self):
        cfg = {
            "config": {
                "modelConfigRules": {
                    "providerModelRules": [
                        {
                            "providerId": "p1",
                            "modelId": "old-disabled",
                            "config": {"enabled": False, "limit": {"context": 128000}},
                        },
                    ],
                    "manualProviderModelRules": [
                        {
                            "providerId": "p1",
                            "modelId": "manual-m",
                            "config": {"optionSpecs": {"reasoningLevel": {"values": ["disabled", "enabled"]}}},
                        },
                    ],
                }
            }
        }
        rule = {"providerId": "p1", "config": {}}
        levels = ["none", "low", "medium", "high", "xhigh"]
        zcode_sync.add_models_to_rule(cfg, rule, ["new-m", "manual-m"], reasoning_levels=levels)

        mcr = cfg["config"]["modelConfigRules"]
        new_rule = next(r for r in mcr["providerModelRules"] if r["modelId"] == "new-m")
        self.assertNotEqual(new_rule["config"].get("enabled"), False)
        self.assertEqual(new_rule["config"]["limit"], {"context": 128000})
        self.assertEqual(new_rule["config"]["optionSpecs"]["reasoningLevel"]["values"], levels)

        manual_rule = next(r for r in mcr["manualProviderModelRules"] if r["modelId"] == "manual-m")
        self.assertEqual(manual_rule["config"]["optionSpecs"]["reasoningLevel"]["values"], levels)
        self.assertFalse(any(r["modelId"] == "manual-m" for r in mcr["providerModelRules"]))


if __name__ == "__main__":
    unittest.main()
