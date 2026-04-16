from flask import Blueprint, current_app
from flask_restplus import Api
from CTF.api.v1.challenges import challenges_namespace

from CTF.api.v1.teams import teams_namespace
from CTF.api.v1.users import users_namespace
from CTF.api.v1.scoreboard import scoreboard_namespace
from CTF.api.v1.statistics import statistics_namespace
from CTF.api.v1.submissions import submissions_namespace
from CTF.api.v1.tags import tags_namespace
from CTF.api.v1.awards import awards_namespace
from CTF.api.v1.hints import hints_namespace
from CTF.api.v1.flags import flags_namespace
from CTF.api.v1.files import files_namespace
from CTF.api.v1.config import configs_namespace
from CTF.api.v1.notifications import notifications_namespace
from CTF.api.v1.pages import pages_namespace
from CTF.api.v1.unlocks import unlocks_namespace

api = Blueprint("api", __name__, url_prefix="/api/v1")
CTF_API_v1 = Api(api, version="v1", doc=current_app.config.get("SWAGGER_UI"))

CTF_API_v1.add_namespace(challenges_namespace, "/challenges")
CTF_API_v1.add_namespace(tags_namespace, "/tags")
CTF_API_v1.add_namespace(awards_namespace, "/awards")
CTF_API_v1.add_namespace(hints_namespace, "/hints")
CTF_API_v1.add_namespace(flags_namespace, "/flags")
CTF_API_v1.add_namespace(submissions_namespace, "/submissions")
CTF_API_v1.add_namespace(scoreboard_namespace, "/scoreboard")
CTF_API_v1.add_namespace(teams_namespace, "/teams")
CTF_API_v1.add_namespace(users_namespace, "/users")
CTF_API_v1.add_namespace(statistics_namespace, "/statistics")
CTF_API_v1.add_namespace(files_namespace, "/files")
CTF_API_v1.add_namespace(notifications_namespace, "/notifications")
CTF_API_v1.add_namespace(configs_namespace, "/configs")
CTF_API_v1.add_namespace(pages_namespace, "/pages")
CTF_API_v1.add_namespace(unlocks_namespace, "/unlocks")
