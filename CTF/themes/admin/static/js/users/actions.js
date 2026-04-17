$(document).ready(function() {
  $(".delete-user").click(function(e) {
    ezq({
      title: "删除用户",
      body: "确定删除 {0} 吗？".format(
        "<strong>" + htmlentities(USER_NAME) + "</strong>"
      ),
      success: function() {
        CTF.fetch("/api/v1/users/" + USER_ID, {
          method: "DELETE"
        })
          .then(function(response) {
            return response.json();
          })
          .then(function(response) {
            if (response.success) {
              window.location = script_root + "/admin/users";
            }
          });
      }
    });
  });

  $(".edit-user").click(function(e) {
    $("#user-info-modal").modal("toggle");
  });

  $(".award-user").click(function(e) {
    $("#user-award-modal").modal("toggle");
  });

  $("#user-award-form").submit(function(e) {
    e.preventDefault();
    var params = $("#user-award-form").serializeJSON(true);
    params["user_id"] = USER_ID;
    CTF.fetch("/api/v1/awards", {
      method: "POST",
      credentials: "same-origin",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json"
      },
      body: JSON.stringify(params)
    })
      .then(function(response) {
        return response.json();
      })
      .then(function(response) {
        if (response.success) {
          window.location.reload();
        } else {
          $("#user-award-form > #results").empty();
          Object.keys(response.errors).forEach(function(key, index) {
            $("#user-award-form > #results").append(
              ezbadge({
                type: "error",
                body: response.errors[key]
              })
            );
            var i = $("#user-award-form").find("input[name={0}]".format(key));
            var input = $(i);
            input.addClass("input-filled-invalid");
            input.removeClass("input-filled-valid");
          });
        }
      });
  });

  $(".delete-submission").click(function(e) {
    e.preventDefault();
    var submission_id = $(this).attr("submission-id");
    var submission_type = $(this).attr("submission-type");
    var submission_challenge = $(this).attr("submission-challenge");

    var body = "<span>确定删除 <strong>{1}</strong> 在 <strong>{2}</strong> 的 <strong>{0}</strong> 提交吗？</span>".format(
      htmlentities(submission_type),
      htmlentities(USER_NAME),
      htmlentities(submission_challenge)
    );

    var row = $(this)
      .parent()
      .parent();

    ezq({
      title: "删除提交",
      body: body,
      success: function() {
        CTF.fetch("/api/v1/submissions/" + submission_id, {
          method: "DELETE",
          credentials: "same-origin",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json"
          }
        })
          .then(function(response) {
            return response.json();
          })
          .then(function(response) {
            if (response.success) {
              row.remove();
            }
          });
      }
    });
  });

  $(".delete-award").click(function(e) {
    e.preventDefault();
    var award_id = $(this).attr("award-id");
    var award_name = $(this).attr("award-name");

    var body = "<span>确定删除 <strong>{1}</strong> 的 <strong>{0}</strong> 奖励吗？</span>".format(
      htmlentities(award_name),
      htmlentities(USER_NAME)
    );

    var row = $(this)
      .parent()
      .parent();

    ezq({
      title: "删除奖励",
      body: body,
      success: function() {
        CTF.fetch("/api/v1/awards/" + award_id, {
          method: "DELETE",
          credentials: "same-origin",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json"
          }
        })
          .then(function(response) {
            return response.json();
          })
          .then(function(response) {
            if (response.success) {
              row.remove();
            }
          });
      }
    });
  });

  $(".correct-submission").click(function(e) {
    var challenge_id = $(this).attr("challenge-id");
    var challenge_name = $(this).attr("challenge-name");
    var row = $(this)
      .parent()
      .parent();

    var body = "<span>确定将 <strong>{1}</strong> 的 <strong>{0}</strong> 标记为已解出吗？</span>".format(
      htmlentities(challenge_name),
      htmlentities(USER_NAME)
    );

    var params = {
      provided: "MARKED AS SOLVED BY ADMIN",
      user_id: USER_ID,
      team_id: TEAM_ID,
      challenge_id: challenge_id,
      type: "correct"
    };

    ezq({
      title: "标记为已解出",
      body: body,
      success: function() {
        CTF.fetch("/api/v1/submissions", {
          method: "POST",
          credentials: "same-origin",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json"
          },
          body: JSON.stringify(params)
        })
          .then(function(response) {
            return response.json();
          })
          .then(function(response) {
            if (response.success) {
              // TODO: Refresh missing and solves instead of reloading
              row.remove();
              window.location.reload();
            }
          });
      }
    });
  });
});
