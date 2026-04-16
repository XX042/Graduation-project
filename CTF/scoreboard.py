from flask import render_template, Blueprint

from CTF.cache import cache, make_cache_key
from CTF.utils import config
from CTF.utils.decorators.visibility import check_score_visibility

from CTF.utils.scores import get_standings

scoreboard = Blueprint("scoreboard", __name__)


@scoreboard.route("/scoreboard")
@check_score_visibility
@cache.cached(timeout=60, key_prefix=make_cache_key)
def listing():
    standings = get_standings()
    return render_template(
        "scoreboard.html",
        standings=standings,
        score_frozen=config.is_scoreboard_frozen(),
    )
