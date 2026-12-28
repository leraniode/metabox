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


def fake(answers):
    return lambda path: next((v for k, v in answers.items() if path.startswith(k)), None)


def test_one_repo_gets_its_own_two_badges(tmp_path, monkeypatch):
    monkeypatch.setattr(live, "ask", fake({"wondertone/tags": [{"name": "v0.5.0"}, {"name": "v0.4.0"}],
                                           "wondertone/actions": {"workflow_runs": [{"conclusion": "success"}]}}))
    live.draw("wondertone", tmp_path)
    assert sorted(p.name for p in tmp_path.iterdir()) == ["tests.svg", "version.svg"]
    assert 'aria-label="version v0.5.0"' in (tmp_path / "version.svg").read_text()
    assert 'aria-label="tests passing"' in (tmp_path / "tests.svg").read_text()


def test_a_repo_that_only_versions_its_parts_has_no_version_badge(tmp_path, monkeypatch):
    monkeypatch.setattr(live, "ask", fake({"x/tags": [{"name": "centrix/v0.2.0"}]}))
    live.draw("x", tmp_path)
    assert [p.name for p in tmp_path.iterdir()] == ["tests.svg"]


def test_only_pushes_count_so_a_stranger_s_pull_request_cannot_change_the_badge(tmp_path, monkeypatch):
    asked = []
    monkeypatch.setattr(live, "ask", lambda path: asked.append(path))
    live.draw("glitter", tmp_path)
    assert any("event=push" in path for path in asked)


def test_a_repo_without_a_duet_is_neutral(tmp_path, monkeypatch):
    monkeypatch.setattr(live, "ask", fake({}))
    live.draw("something-new", tmp_path)
    assert live.NEUTRAL[0] in (tmp_path / "version.svg").read_text()
