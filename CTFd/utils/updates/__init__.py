from flask import current_app as app
from CTFd.utils import get_config, set_config
from CTFd.utils.config import is_setup
import time


def update_check(force=False):
    """
    Local builds skip upstream update checks and keep version notices disabled.
    Users can opt-out of scheduling this check entirely by specifying UPDATE_CHECK = False in config.py.

    :param force:
    :return:
    """
    # If UPDATE_CHECK is disabled don't check for updates at all.
    if app.config.get("UPDATE_CHECK") is False:
        return

    # Don't do an update check if not setup
    if is_setup() is False:
        return

    # Get when we should check for updates next.
    next_update_check = get_config("next_update_check") or 0

    # If we have passed our saved time or we are forcing we should check.
    update = (next_update_check < time.time()) or force

    if update:
        set_config("version_latest", None)
        set_config("next_update_check", int(time.time() + 43200))
