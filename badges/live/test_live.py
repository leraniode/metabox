import live


def test_newest_is_by_number_not_by_letter():
    assert live.newest(["v0.9.0", "v0.10.0", "v0.2.1"]) == "v0.10.0"


def test_a_finished_version_beats_its_own_preview():
    assert live.newest(["v1.0.0-rc.1", "v1.0.0"]) == "v1.0.0"


def test_tags_for_a_part_do_not_count():
    assert live.newest(["centrix/v2.0.0", "nightly"]) is None


def test_a_cancelled_run_says_nothing():
    assert live.tests([{"conclusion": "cancelled"}, {"conclusion": "failure"}]) == "failing"
    assert live.tests([]) is None


def test_the_words_are_in_the_badge_for_screen_readers():
    assert 'aria-label="tests failing"' in live.badge("tests", "failing", live.EMBER)
