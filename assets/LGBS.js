jQuery(document).ready(function ($) {
  let draggedType = null;
  let selectedWidget = null; // The widget being edited

  // Drag start
  $(document).on("dragstart", ".LGBS-widget", function (e) {
    draggedType = $(this).data("type");
    e.originalEvent.dataTransfer.effectAllowed = "move";
  });

  $("#drop-zone").on("dragover", function (e) {
    e.preventDefault();
    $(this).addClass("drag-over");
  });

  $("#drop-zone").on("dragleave", function () {
    $(this).removeClass("drag-over");
  });

  $(document).on("dragover", ".LGBS-grid-cell", function (e) {
    e.preventDefault();
    $(this).addClass("drag-over-grid");
    if ($(this).text().trim() === "Drop here") {
      $(this).empty();
    }
  });
  $(document).on("dragover", ".LGBS-post-template", function (e) {
    e.preventDefault();

    // Find the h1 inside
    const heading = $(this).find("h3");

    if (heading.length && heading.text().trim() === "Create Post Template") {
      // Remove everything except .all_buttons
      $(this).children().not(".all_buttons, .LGBS-edit-icon").remove();
    }
  });

  $(document).on("dragleave", ".LGBS-grid-cell", function () {
    $(this).removeClass("drag-over-grid");
  });
  $("#drop-zone").on("drop", function (e) {
    e.preventDefault();
    $(this).removeClass("drag-over");
    $(".LGBS-placeholder").remove();

    let widgetHtml = "";

    if (draggedType === "heading") {
      widgetHtml = `
      <div class="LGBS-widget-wrapper">
          <div class="LGBS-edit-icon">✎</div>
          <h1 class="LGBS-heading" contenteditable="true">Edit heading...</h1>
         
      </div>`;
    } else if (draggedType === "paragraph") {
      widgetHtml = `
      <div class="LGBS-widget-wrapper">
          <div class="LGBS-edit-icon">✎</div>
          <p class="LGBS-text" contenteditable="true">Edit Text...</p>
         
      </div>`;
    } else if (draggedType === "grid") {
      widgetHtml = `
      <div class="LGBS-widget-wrapper">
          <div class="LGBS-edit-icon">✎</div>
          <div class="LGBS-grid" style="display:grid; grid-template-columns: repeat(2,1fr); gap:10px;">
             <div class="LGBS-grid-row"><div class="LGBS-grid-cell" contenteditable="true"></div></div>
             
          </div>
          
      </div>`;
    } else if (draggedType === "post-template") {
      widgetHtml = `
    
      <div class="LGBS-post-template LGBS-widget-wrapper">
       <div class="LGBS-edit-icon">✎</div>
          <h3>Create Post Template</h3>
          <div class="LGBS-post-template-dropzone">
              Drop your post widgets here...
          </div>
      </div>
    `;
    } else if (draggedType === "image-widget") {
      widgetHtml = `
    <div class="LGBS-widget-wrapper" data-type="image">
        <div class="LGBS-edit-icon">✎</div>
        <img src="https://via.placeholder.com/150" 
             class="LGBS-image-widget" 
             style="max-width:100%; display:block; margin:auto;" />
    </div>`;
    }

    // check if dropped inside a grid cell
    let target = $(e.target).closest(".LGBS-grid-cell, .LGBS-post-template");
    if (target.length) {
      let wrapper = $(
        '<div class="LGBS-widget-wrapper" data-type="' +
          draggedType +
          '"></div>'
      );
      let widgetElement = $(widgetHtml);

      let buttonsall = $(`
  <div class="all_buttons">
    <button class="LGBS-edit-btn">Edit</button>
    <button class="LGBS-remove-btn">Remove Widget</button>
    <img class="LGBS-move-up" 
         src="https://localdev.mi6.global/wp-content/uploads/2025/08/up-arrow.png" 
         width="16" 
         style="height:auto; cursor:pointer;">
    <img class="LGBS-move-down"  
         src="https://localdev.mi6.global/wp-content/uploads/2025/08/up-arrow.png" 
         width="16" 
         style="height:auto; cursor:pointer; transform: rotate(180deg);">
  </div>
`);

      wrapper.append(widgetElement).append(buttonsall);
      target.append(wrapper);
      target.removeClass("drag-over-grid");
      return;
    }

    // otherwise drop into #drop-zone
    let wrapper = $(
      '<div class="LGBS-widget-wrapper" data-type="' + draggedType + '"></div>'
    );
    let widgetElement = $(widgetHtml);

    let buttonsall = $(`
  <div class="all_buttons">
    <button class="LGBS-edit-btn">Edit</button>
    <button class="LGBS-remove-btn">Remove Widget</button>
    <img class="LGBS-move-up" 
         src="https://localdev.mi6.global/wp-content/uploads/2025/08/up-arrow.png" 
         width="16" 
         style="height:auto; cursor:pointer;">
    <img class="LGBS-move-down"  
         src="https://localdev.mi6.global/wp-content/uploads/2025/08/up-arrow.png" 
         width="16" 
         style="height:auto; cursor:pointer; transform: rotate(180deg);">
  </div>
`);

    if (draggedType === "grid") {
      let addRowBtn = $('<button class="LGBS-add-row">Add Row</button>');
      let removeRowBtn = $(
        '<button class="LGBS-Remove-row">Remove Row</button>'
      );
      buttonsall.append(addRowBtn).append(removeRowBtn);
    }

    wrapper.append(widgetElement).append(buttonsall);
    $(this).append(wrapper);
  });

  // Move Up
  $(document).on("click", ".LGBS-move-up", function () {
    let wrapper = $(this).closest(".LGBS-widget-wrapper");
    wrapper.prev(".LGBS-widget-wrapper").before(wrapper);
  });

  // Move Down
  $(document).on("click", ".LGBS-move-down", function () {
    let wrapper = $(this).closest(".LGBS-widget-wrapper");
    wrapper.next(".LGBS-widget-wrapper").after(wrapper);
  });

  // Toggle edit toolbar on icon click
  $(document).on("click", ".LGBS-edit-icon", function (e) {
    e.stopPropagation();
    const $inner = $(this).closest(".LGBS-widget-wrapper");
    const $buttons = $inner.next(".all_buttons"); // immediate sibling
    // or: const $buttons = $inner.siblings(".all_buttons");

    $buttons.toggle(); // show/hide this one
  });

  // Allow grid cells to accept drops too

  //edit Button

  $(document).on("click", ".LGBS-edit-btn", function () {
    let wrapper = $(this).closest(".LGBS-widget-wrapper");
    selectedWidget = wrapper.find("h1, p, .LGBS-grid, .LGBS-image-widget");

    let type = wrapper.data("type");

    // Reset controls
    $(".LGBS-text-style-controls").hide();
    $(".LGBS-grid-controls").hide();
    $(".LGBS-font-controls").hide();
    $(".LGBS-image-controls").hide();
    $(".LGBS-postmeta-controls").hide();
$(".LGBS-textarea-style-controls").hide();
    if (type === "grid") {
      // your existing grid logic
      let rows = $(".LGBS-grid").children().length;
      $("#LGBS-grid-cols").val(rows);
      $(".LGBS-grid-controls").show();
    } else if (type === "heading") {
      $(".LGBS-text-style-controls").show();
    } else if (type === "image-widget") {
      // Set current image URL into the input field
      $("#LGBS-image-url").val(selectedWidget.attr("src"));
      $(".LGBS-image-controls").show();
    } else if (type === "heading") {
      $(".LGBS-font-controls").show();
      $(".LGBS-postmeta-controls").show();
    }
    else if (type === "paragraph") {
      $(".LGBS-textarea-style-controls").show();
    }
    $("#LGBS-edit-panel").addClass("show_edit");
  });
  $(document).on("click", "#LGBS-apply-image", function () {
    if (selectedWidget && selectedWidget.hasClass("LGBS-image-widget")) {
      let newUrl = $("#LGBS-image-url").val().trim();
      if (newUrl) {
        selectedWidget.attr("src", newUrl);
      }
    }
  });

  $(document).on("change", "#LGBS-postmeta-checkbox", function () {
    if ($(this).is(":checked")) {
      $.post(
        lgbs_ajax.ajaxurl,
        { action: "LGBS_get_posts" },
        function (response) {
          console.log("AJAX response:", response);

          const $select = $("#LGBS-postmeta-select");
          $select
            .empty()
            .show()
            .append('<option value="" selected>SELECT</option>');

          if (response.success && response.data.length > 0) {
            $.each(response.data, function (i, post) {
              $select.append(
                `<option value="${post.id}">${post.title}</option>`
              );
            });
          } else {
            $select.append("<option>No posts found</option>");
          }
        }
      );
    } else {
      $("#LGBS-postmeta-select").hide();
    }
  });


//post description
  $(document).on("change", "#LGBS-postmeta-checkboxtextarea", function () {
    if ($(this).is(":checked")) {
      $.post(
        lgbs_ajax.ajaxurl,
        { action: "LGBS_get_poststextarea" },
        function (response) {
          console.log("AJAX response:", response);

          const $select = $("#LGBS-postmeta-selecttextarea");
          $select
            .empty()
            .show()
            .append('<option value="" selected>SELECT</option>');

         if (response.success && response.data.length > 0) {
  $.each(response.data, function (i, post) {
    // Trim to 10 words (you can change number)
    let words = post.excerpt.split(/\s+/).slice(0, 20).join(" ");
    if (post.excerpt.split(/\s+/).length > 20) {
      words += "...";
    }

    $select.append(
      `<option value="${post.id}">${words}</option>`
    );
  });
}
else {
            $select.append("<option>No posts found</option>");
          }
        }
      );
    } else {
      $("#LGBS-postmeta-selecttextarea").hide();
    }
  });


 $(document).on("change", "#LGBS-postmeta-selecttextarea", function () {
    const post_id = $(this).val(); // gets the value (like 80, 78, 73)
    const post_exert = $(this).find(":selected").text(); // gets the title text

    if (post_exert) {
      selectedWidget.text(post_exert);
    }
  });







  $(document).on("change", "#LGBS-postmeta-select", function () {
    const post_id = $(this).val(); // gets the value (like 80, 78, 73)
    const post_title = $(this).find(":selected").text(); // gets the title text

    if (post_title) {
      selectedWidget.text(post_title);
    }
  });

  $(document).on("change", "#LGBS-postmeta-image-checkbox", function () {
    if ($(this).is(":checked")) {
      // Fetch posts with featured images
      $.post(
        lgbs_ajax.ajaxurl,
        { action: "LGBS_get_posts_with_images" },
        function (response) {
          console.log("AJAX response (images):", response);

          const $select = $("#LGBS-postmeta-image-select");
          $select
            .empty()
            .show()
            .append('<option value="" selected>SELECT</option>');

          if (response.success && response.data.length > 0) {
            $.each(response.data, function (i, post) {
              // store image URL in data attribute
              $select.append(
                `<option value="${post.id}" data-image="${post.featured_image}">
                            ${post.title}
                        </option>`
              );
            });
          } else {
            $select.append("<option>No posts found</option>");
          }
        }
      );
    } else {
      $("#LGBS-postmeta-image-select").hide();
    }
  });

  // When user selects a post title
  $(document).on("change", "#LGBS-postmeta-image-select", function () {
    const imageUrl = $(this).find(":selected").data("image");

    if (imageUrl) {
      selectedWidget.attr("src", imageUrl);
    }
  });

  $(document).on("click", "#LGBS-duplicate-row", function () {
    // Select the last row in the grid
    let $lastRow = $(".LGBS-grid .LGBS-grid-row").last();

    if ($lastRow.length) {
      // Clone the row including everything inside (structure, widgets, buttons, h1, etc.)
      let $newRow = $lastRow.clone(true, true);

      // Append the cloned row to the end of the grid
      $(".LGBS-grid").append($newRow);
    }
  });

  // Apply changes
  $("#LGBS-apply-changes, #LGBS-apply-changes2").on("click", function () {
    if (selectedWidget) {
      // === Font size ===
      if (selectedWidget.hasClass("LGBS-heading")) {
        // Font Size
        let newFontSize = $("#LGBS-font-size").val();
        if (newFontSize) {
          selectedWidget.css("font-size", newFontSize + "px");
        }

        // Font Color
        let newFontColor = $("#LGBS-font-color").val();
        if (newFontColor && newFontColor !== "") {
          selectedWidget.css("color", newFontColor);
        }

        // Font Weight
        let newFontWeight = $("#LGBS-font-weight").val();
        if (newFontWeight) {
          selectedWidget.css("font-weight", newFontWeight);
        }

        // Margin
        let newMargin = $("#LGBS-margin").val();
        if (newMargin) {
          selectedWidget.css("margin", newMargin + "px");
        }

        // Padding
        let newPadding = $("#LGBS-padding").val();
        if (newPadding) {
          selectedWidget.css("padding", newPadding + "px");
        }

        // Background Color
        let newBgColor = $("#LGBS-bg-color").val();

        if (newBgColor && newBgColor !== "") {
          selectedWidget.css("background-color", newBgColor);
        }

        // Text Align
        let newTextAlign = $("#LGBS-text-align").val();
        if (newTextAlign) {
          selectedWidget.css("text-align", newTextAlign);
        }

        let marginTop = $("#LGBS-margin-top").val();
        let marginRight = $("#LGBS-margin-right").val();
        let marginBottom = $("#LGBS-margin-bottom").val();
        let marginLeft = $("#LGBS-margin-left").val();

        // Apply only if at least one value is given
        if (marginTop || marginRight || marginBottom || marginLeft) {
          selectedWidget.css({
            "margin-top": marginTop ? marginTop + "px" : "",
            "margin-right": marginRight ? marginRight + "px" : "",
            "margin-bottom": marginBottom ? marginBottom + "px" : "",
            "margin-left": marginLeft ? marginLeft + "px" : "",
          });
        }
        $(
          "#LGBS-padding-top, #LGBS-padding-right, #LGBS-padding-bottom, #LGBS-padding-left"
        ).on("input", function () {
          var top = $("#LGBS-padding-top").val() || 0;
          var right = $("#LGBS-padding-right").val() || 0;
          var bottom = $("#LGBS-padding-bottom").val() || 0;
          var left = $("#LGBS-padding-left").val() || 0;

          if (selectedWidget) {
            $(selectedWidget).css(
              "padding",
              top + "px " + right + "px " + bottom + "px " + left + "px"
            );
          }
        });
      }

      // === Grid ===
      if (selectedWidget.hasClass("LGBS-grid")) {
        let cols = parseInt($("#LGBS-grid-cols").val(), 10);
        if (cols >= 1 && cols <= 10) {
          selectedWidget.css("grid-template-columns", `repeat(${cols}, 1fr)`);
        }
      }

      // === Post Meta Title ===
      if (selectedWidget.hasClass("LGBS-heading")) {
        const usePostMeta = $("#LGBS-postmeta-checkbox").is(":checked");

        if (usePostMeta) {
          const selectedTitle = $(
            "#LGBS-postmeta-select option:selected"
          ).text();
          if (selectedTitle) {
            selectedWidget.text(selectedTitle);
            selectedWidget.attr("data-postmeta", "true");
            selectedWidget.attr(
              "data-post-id",
              $("#LGBS-postmeta-select").val()
            );
          }
        } else {
          selectedWidget.attr("data-postmeta", "false");
        }
      }

      if (selectedWidget.hasClass("LGBS-image-widget")) {
        let object_fit = $("#LGBS-image-objectfit").val();
        if (object_fit && object_fit !== "") {
          selectedWidget.css("object-fit", object_fit);
        }
         let image_width = $("#LGBS-image-width").val();
         if (image_width && image_width !== "") {
          selectedWidget.css("width", image_width);
        }
         let image_length = $("#LGBS-image-height").val();
         if (image_length && image_length !== "") {
          selectedWidget.css("height", image_length);
        }
         let image_margin = $("#LGBS-image-margin").val();
         if (image_margin && image_margin !== "") {
          selectedWidget.css("margin", image_margin);
        }
        let image_padding = $("#LGBS-image-padding").val();
         if (image_padding && image_padding !== "") {
          selectedWidget.css("padding", image_padding);
        }
        let image_radius = $("#LGBS-image-border-radius").val();
         if (image_radius && image_radius !== "") {
          selectedWidget.css("border-radius", image_radius);
        }
      }
      if (selectedWidget.hasClass("LGBS-text")) {
        // Font Size
        let newFontSize = $("#LGBS-font-sizetextarea").val();
        if (newFontSize) {
          selectedWidget.css("font-size", newFontSize + "px");
        }

        // Font Color
        let newFontColor = $("#LGBS-font-colortextarea").val();
        if (newFontColor && newFontColor !== "") {
          selectedWidget.css("color", newFontColor);
        }

        // Font Weight
        let newFontWeight = $("#LGBS-font-weighttextarea").val();
        if (newFontWeight) {
          selectedWidget.css("font-weight", newFontWeight);
        }

        // Margin
        let newMargin = $("#LGBS-margintextarea").val();
        if (newMargin) {
          selectedWidget.css("margin", newMargin + "px");
        }

        // Padding
        let newPadding = $("#LGBS-paddingtextarea").val();
        if (newPadding) {
          selectedWidget.css("padding", newPadding + "px");
        }

        // Background Color
        let newBgColor = $("#LGBS-bg-colortextarea").val();

        if (newBgColor && newBgColor !== "") {
          selectedWidget.css("background-color", newBgColor);
        }

        // Text Align
        let newTextAlign = $("#LGBS-text-aligntextarea").val();
        if (newTextAlign) {
          selectedWidget.css("text-align", newTextAlign);
        }

        let marginTop = $("#LGBS-margin-toptextarea").val();
        let marginRight = $("#LGBS-margin-righttextarea").val();
        let marginBottom = $("#LGBS-margin-bottomtextarea").val();
        let marginLeft = $("#LGBS-margin-lefttextarea").val();

        // Apply only if at least one value is given
        if (marginTop || marginRight || marginBottom || marginLeft) {
          selectedWidget.css({
            "margin-top": marginTop ? marginTop + "px" : "",
            "margin-right": marginRight ? marginRight + "px" : "",
            "margin-bottom": marginBottom ? marginBottom + "px" : "",
            "margin-left": marginLeft ? marginLeft + "px" : "",
          });
        }
        $(
          "#LGBS-padding-toptextarea, #LGBS-padding-righttextarea, #LGBS-padding-bottomtextarea, #LGBS-padding-lefttextarea"
        ).on("input", function () {
          var top = $("#LGBS-padding-top").val() || 0;
          var right = $("#LGBS-padding-right").val() || 0;
          var bottom = $("#LGBS-padding-bottom").val() || 0;
          var left = $("#LGBS-padding-left").val() || 0;

          if (selectedWidget) {
            $(selectedWidget).css(
              "padding",
              top + "px " + right + "px " + bottom + "px " + left + "px"
            );
          }
        });
      }
    }
  });

  // Remove widget on click
  $(document).on("click", ".LGBS-remove-btn", function () {
    $(this).closest(".LGBS-widget-wrapper").remove();
  });
  $(document).on("click", "#remove-edit_class", function () {
    $(this).closest("#LGBS-edit-panel").removeClass("show_edit");
  });

  // adding row
  $(document).on("click", ".LGBS-add-row", function () {
    // Find the nearest grid container
    let maingrid = $(this).closest(".LGBS-widget-wrapper").find(".LGBS-grid");

    // Create a new row with one cell (you can change this to add more cells)
    let addRow = $(
      '<div class="LGBS-grid-row"><div class="LGBS-grid-cell" contenteditable="true"></div></div>'
    );

    // Append the new row to the grid
    maingrid.append(addRow);
  });

  // Remove row
  $(document).on("click", ".LGBS-Remove-row", function () {
    // Find the nearest grid container
    let maingrid = $(this).closest(".LGBS-widget-wrapper").find(".LGBS-grid");

    // Remove the last row, but only if there's more than one row
    if (maingrid.find(".LGBS-grid-row").length > 0) {
      maingrid.find(".LGBS-grid-row").last().remove();
    }
  });
});
jQuery(document).ready(function ($) {
  $("#save_LGBS_data").on("click", function () {
    let htmlData = $("#drop-zone").html();

    $.post(
      lgbs_ajax.ajaxurl,
      {
        action: "lgbs_save_html",
        security: lgbs_ajax.nonce, // nonce must match in PHP
        html: htmlData,
      },
      function (response) {
        console.log(response); // debug
        if (response.success) {
          alert("Saved!");
        } else {
          alert("Error saving data: " + (response.data || "Unknown error"));
        }
      }
    );
  });
});
