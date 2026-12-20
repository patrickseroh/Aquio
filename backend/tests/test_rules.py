from app import rules

TH = 0.6


def test_clean_no_issues_is_baik():
    a = rules.assess("Clean", 0.95, {"bau": "tidak", "warna": "jernih", "hujan": "tidak"}, None, None, TH)
    assert a.overall == "baik"
    assert a.notes == []


def test_polluted_is_tidak_disarankan():
    assert rules.assess("Polluted", 0.9, {}, None, None, TH).overall == "tidak_disarankan"


def test_questionnaire_escalates_clean_photo():
    a = rules.assess("Clean", 0.95, {"bau": "busuk_belerang"}, None, None, TH)
    assert a.overall == "perhatian"


def test_black_water_answer_escalates_to_tidak_disarankan():
    assert rules.assess("Cloudy", 0.9, {"warna": "kehitaman"}, None, None, TH).overall == "tidak_disarankan"


def test_kaporit_is_info_only():
    a = rules.assess("Clean", 0.95, {"bau": "kaporit"}, None, None, TH)
    assert a.overall == "baik" and a.notes[0].level == "info"


def test_low_confidence_is_tidak_yakin():
    a = rules.assess("Polluted", 0.4, {}, None, None, TH)
    assert a.overall == "tidak_yakin"
    assert a.visual["uncertain"] is True


def test_low_confidence_keeps_questionnaire_warnings():
    a = rules.assess("Clean", 0.4, {"hujan": "ya"}, None, None, TH)
    assert a.overall == "perhatian"
    assert any("gelas bening" in r for r in a.recommendations)


def test_ph_tds_out_of_range():
    a = rules.assess("Clean", 0.95, {}, 9.1, 450, TH)
    assert a.overall == "perhatian"
    assert [p["meets"] for p in a.parameters] == [False, False]


def test_ph_tds_boundaries_meet_standard():
    a = rules.assess("Clean", 0.95, {}, 6.5, 299, TH)
    assert all(p["meets"] for p in a.parameters)


def test_unknown_answers_are_ignored():
    assert rules.validate_answers({"bau": "wangi", "x": "y", "hujan": "ya"}) == {"hujan": "ya"}


def test_out_of_range_note_uses_indonesian_decimal():
    a = rules.assess("Clean", 0.95, {}, 9.1, None, TH)
    assert "pH 9,1 berada di luar baku mutu" in a.notes[-1].text
