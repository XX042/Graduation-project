from flask import render_template
from CTF.utils.decorators import admins_only
from CTF.models import Notifications
from CTF.admin import admin


@admin.route("/admin/notifications")
@admins_only
def notifications():
    notifs = Notifications.query.order_by(Notifications.id.desc()).all()
    return render_template("admin/notifications.html", notifications=notifs)
