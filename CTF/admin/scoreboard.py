from flask import render_template
from CTF.utils.decorators import admins_only
from CTF.admin import admin
from CTF.scoreboard import get_standings


@admin.route("/admin/scoreboard")
@admins_only
def scoreboard_listing():
    standings = get_standings(admin=True)
    return render_template("admin/scoreboard.html", standings=standings)
