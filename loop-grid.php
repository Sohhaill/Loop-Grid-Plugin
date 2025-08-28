<?php
/**
 * Plugin Name: Loop Grid 
 * Plugin URI: https://example.com/my-plugin
 * Description: Loop Grid plugin like elementor 
 * Version: 1.0
 * Author: Muhammad Sohail
 * Author URI: https://example.com
 * License: GPLv2 or later
 * Text Domain: LGBS
 */

// Exit if accessed directly.
if (!defined('ABSPATH')) {
    exit;
}

/**
 * Enqueue plugin CSS and JavaScript
 */
function LGBS_enqueue_assets()
{
    // CSS
    wp_enqueue_style(
        'LGBS-plugin-style',
        plugin_dir_url(__FILE__) . 'assets/LGBS.css',
        array(),
        filemtime(plugin_dir_path(__FILE__) . 'assets/LGBS.css'), // ✅ Auto version
        'all'
    );

    // JS
    wp_enqueue_script(
        'LGBS-plugin-script',
        plugin_dir_url(__FILE__) . 'assets/LGBS.js',
        array('jquery'), // dependencies
        filemtime(plugin_dir_path(__FILE__) . 'assets/LGBS.js'),
        true // load in footer
    );
    wp_localize_script('LGBS-plugin-script', 'lgbs_ajax', array(
        'ajaxurl' => admin_url('admin-ajax.php'),
        'nonce' => wp_create_nonce('lgbs_save_nonce'),
    ));
}
add_action('wp_enqueue_scripts', 'LGBS_enqueue_assets');
add_action('admin_enqueue_scripts', 'LGBS_enqueue_assets');


add_action('wp_ajax_LGBS_get_posts', 'LGBS_get_posts_callback');
function LGBS_get_posts_callback()
{
    $posts = get_posts(array(
        'numberposts' => -1,
        'post_status' => 'publish',
    ));

    $data = array();
    foreach ($posts as $post) {
        $data[] = array(
            'id' => $post->ID,
            'title' => $post->post_title,
        );
    }

    wp_send_json_success($data);
}


add_action('wp_ajax_LGBS_get_poststextarea', 'LGBS_get_poststextarea_callback');
function LGBS_get_poststextarea_callback()
{
    $posts = get_posts(array(
        'numberposts' => -1,
        'post_status' => 'publish',
    ));

    $data = array();
    foreach ($posts as $post) {
        $data[] = array(
            'id' => $post->ID,
            'excerpt' => $post->post_excerpt,
        );
    }

    wp_send_json_success($data);
}










add_action('wp_ajax_LGBS_get_posts_with_images', 'LGBS_get_posts_with_images');
add_action('wp_ajax_nopriv_LGBS_get_posts_with_images', 'LGBS_get_posts_with_images');

function LGBS_get_posts_with_images()
{
    $posts = get_posts(array(
        'post_type' => 'post',
        'posts_per_page' => 20,
    ));

    $data = array();
    foreach ($posts as $post) {
        $data[] = array(
            'id' => $post->ID,
            'title' => $post->post_title,
            'featured_image' => get_the_post_thumbnail_url($post->ID, 'full'),
        );
    }

    wp_send_json_success($data);
}

function LGBS_register_menu()
{
    add_menu_page(
        'Loop Grid',
        'Loop Grid',
        'manage_options',
        'lgbs-custom-plugin',
        'LGBS_admin_page',
        'dashicons-smiley',
        25
    );
}
add_action('admin_menu', 'LGBS_register_menu');
add_action('wp_ajax_lgbs_save_html', 'lgbs_save_html');
function lgbs_save_html()
{
    // Verify nonce
    check_ajax_referer('lgbs_save_nonce', 'security');

    if (isset($_POST['html'])) {
        $allowed_tags = wp_kses_allowed_html('post'); // start with default allowed tags
        // Add style attribute globally
        foreach ($allowed_tags as $tag => $attrs) {
            $allowed_tags[$tag]['style'] = true;
        }

        $clean_html = wp_kses($_POST['html'], $allowed_tags);
        update_option('lgbs_saved_html', $clean_html);
        wp_send_json_success();
    }
    wp_send_json_error();
}

// Shortcode to display saved HTML
add_shortcode('lgbs_frontend', 'lgbs_frontend_shortcode');
function lgbs_frontend_shortcode()
{
    $html = get_option('lgbs_saved_html', '');
    return '<div class="lgbs-front-end container">' . $html . '</div>';
}

function LGBS_admin_page()
{
    ?>
    <div class="LGBS_main">
        <div class="wrap">
            <h1>Drag & Drop Widgets</h1>
            <button id="save_LGBS_data">Save Data </button>

            <div id="LGBS-container">
                <!-- Left panel -->
                <div class="LGBS-left">
                    <div class="LGBS-widget" draggable="true" data-type="heading">Heading Widget</div>
                    <p class="LGBS-widget" draggable="true" data-type="paragraph">Text Editor</p>
                    <div class="LGBS-widget" draggable="true" data-type="grid">Grid Widget</div>
                    <div class="LGBS-widget" draggable="true" data-type="image-widget">Image</div>


                </div>

                <!-- Right panel -->
                <div class="LGBS-right" id="drop-zone">
                    <?php
                    $html = get_option('lgbs_saved_html', '');
                    echo $html;
                    ?>
                </div>


                <!-- Edit Panel -->
                <div id="LGBS-edit-panel">
                    <h2>Edit Widget</h2>
                    <button id="LGBS-apply-changes">Apply</button>
                    <div class="LGBS-text-style-controls" style="display: none;">
                        <div class="post-meta">
                            <input type="checkbox" id="LGBS-postmeta-checkbox" />
                            <label for="LGBS-postmeta-checkbox">Enable Post Meta</label>
                            <select id="LGBS-postmeta-select" style="display:none;">

                            </select>
                        </div>
                        <!-- Font Size -->
                        <div class="lgbs-control">
                            <label for="LGBS-font-size">Font Size (px)</label>
                            <input type="number" id="LGBS-font-size" min="8" max="100" step="1">
                        </div>

                        <!-- Font Weight -->
                        <div class="lgbs-control">
                            <label for="LGBS-font-weight">Font Weight</label>
                            <select id="LGBS-font-weight">
                                <option value="">Default</option>
                                <option value="100">Thin</option>
                                <option value="200">Extra Light</option>
                                <option value="300">Light</option>
                                <option value="400">Normal</option>
                                <option value="500">Medium</option>
                                <option value="600">Semi Bold</option>
                                <option value="700">Bold</option>
                                <option value="800">Extra Bold</option>
                                <option value="900">Black</option>
                            </select>
                        </div>

                        <!-- Font Color -->
                        <div class="lgbs-control">
                            <label for="LGBS-font-color">Font Color</label>
                            <select id="LGBS-font-color">
                                <option value="white">White</option>
                                <option value="black" selected>Black</option>
                                <option value="red">Red</option>
                                <option value="blue">Blue</option>
                                <option value="green">Green</option>
                                <option value="yellow">Yellow</option>
                                <option value="orange">Orange</option>
                                <option value="purple">Purple</option>
                                <option value="gray">Gray</option>
                            </select>
                        </div>


                        <!-- Background Color -->
                        <div class="lgbs-control">
                            <label for="LGBS-bg-color">Background Color</label>

                            <select id="LGBS-bg-color">
                                <option value="white" selected>White</option>
                                <option value="black">Black</option>
                                <option value="red">Red</option>
                                <option value="blue">Blue</option>
                                <option value="green">Green</option>
                                <option value="yellow">Yellow</option>
                                <option value="orange">Orange</option>
                                <option value="purple">Purple</option>
                                <option value="gray">Gray</option>
                            </select>
                        </div>

                        <!-- Text Alignment -->
                        <div class="lgbs-control">
                            <label for="LGBS-text-align">Text Align</label>
                            <select id="LGBS-text-align">
                                <option value="">Default</option>
                                <option value="left">Left</option>
                                <option value="center">Center</option>
                                <option value="right">Right</option>
                                <option value="justify">Justify</option>
                            </select>
                        </div>


                        <!-- Margin -->
                        <div class="lgbs-control lgbs-grid-4">
                            <label>Margin (px)</label>
                            <input type="number" id="LGBS-margin-top" placeholder="Top">
                            <input type="number" id="LGBS-margin-right" placeholder="Right">
                            <input type="number" id="LGBS-margin-bottom" placeholder="Bottom">
                            <input type="number" id="LGBS-margin-left" placeholder="Left">
                        </div>

                        <!-- Padding -->
                        <div class="lgbs-control lgbs-grid-4">
                            <label>Padding (px)</label>
                            <input type="number" id="LGBS-padding-top" placeholder="Top">
                            <input type="number" id="LGBS-padding-right" placeholder="Right">
                            <input type="number" id="LGBS-padding-bottom" placeholder="Bottom">
                            <input type="number" id="LGBS-padding-left" placeholder="Left">
                        </div>

                    </div>


                    <div class="LGBS-grid-controls" style="display: none;">
                        <label>Columns:</label>
                        <input type="number" id="LGBS-grid-cols" min="1" max="10">
                        <button id="LGBS-duplicate-row" style="margin-top:10px;" type="button">Duplicate Row</button>
                    </div>

                    <div class="LGBS-postmeta-controls" style="
    display: flex;
    flex-direction: column;
    gap: 7px;
">
                        <label>
                            <input type="checkbox" id="LGBS-postmeta-checkbox"> Use Post Meta Title
                        </label>
                        <select id="LGBS-postmeta-select" style="display:none;">
                            <option value="" selected>SELECT</option>
                        </select>
                    </div>
                    <div class="LGBS-image-controls" style="display:none;">
                        <label>Image URL:</label>
                        <input type="text" id="LGBS-image-url" placeholder="Paste image URL here" />

                        <div style="display: flex; flex-direction: column; gap: 8px; margin: 15px 0px;">
                            <label> Use Post Meta Image </label>
                            <input type="checkbox" id="LGBS-postmeta-image-checkbox" />
                            <select id="LGBS-postmeta-image-select" style="display:none;">
                                <option value="" selected>SELECT</option>
                            </select>
                        </div>

                        <!-- Image Style Controls -->
                        <div class="LGBS-image-style-controls"
                            style="display: flex; flex-direction: column; gap: 10px; margin-top: 10px;">
                            <!-- Object Fit -->
                            <label for="LGBS-image-objectfit">Object Fit:</label>
                            <select id="LGBS-image-objectfit">
                                <option value="fill">Fill</option>
                                <option value="contain">Contain</option>
                                <option value="cover" selected>Cover</option>
                                <option value="none">None</option>
                                <option value="scale-down">Scale Down</option>
                            </select>

                            <!-- Width -->
                            <label for="LGBS-image-width">Width (px or %):</label>
                            <input type="text" id="LGBS-image-width" placeholder="e.g. 200px or 50%" />

                            <!-- Height -->
                            <label for="LGBS-image-height">Height (px or %):</label>
                            <input type="text" id="LGBS-image-height" placeholder="e.g. 200px or auto" />

                            <!-- Margin -->
                            <label for="LGBS-image-margin">Margin:</label>
                            <input type="text" id="LGBS-image-margin" placeholder="e.g. 10px 15px 10px 15px" />

                            <!-- Padding -->
                            <label for="LGBS-image-padding">Padding:</label>
                            <input type="text" id="LGBS-image-padding" placeholder="e.g. 5px" />

                            <!-- Border Radius -->
                            <label for="LGBS-image-border-radius">Border Radius:</label>
                            <input type="text" id="LGBS-image-border-radius" placeholder="e.g. 10px or 50%" />
                        </div>
                    </div>
                    <div class="LGBS-textarea-style-controls" style="display: none;">
                        <div class="post-metatextarea">
                            <input type="checkbox" id="LGBS-postmeta-checkboxtextarea" />
                            <label for="LGBS-postmeta-checkboxtextarea">Enable Post Meta</label>
                            <select id="LGBS-postmeta-selecttextarea" style="display:none;">

                            </select>
                        </div>
                        <!-- Font Size -->
                        <div class="lgbs-control">
                            <label for="LGBS-font-sizetextarea">Font Size (px)</label>
                            <input type="number" id="LGBS-font-sizetextarea" min="8" max="100" step="1">
                        </div>

                        <!-- Font Weight -->
                        <div class="lgbs-control">
                            <label for="LGBS-font-weighttextarea">Font Weight</label>
                            <select id="LGBS-font-weighttextarea">
                                <option value="">Default</option>
                                <option value="100">Thin</option>
                                <option value="200">Extra Light</option>
                                <option value="300">Light</option>
                                <option value="400">Normal</option>
                                <option value="500">Medium</option>
                                <option value="600">Semi Bold</option>
                                <option value="700">Bold</option>
                                <option value="800">Extra Bold</option>
                                <option value="900">Black</option>
                            </select>
                        </div>

                        <!-- Font Color -->
                        <div class="lgbs-control">
                            <label for="LGBS-font-colortextarea">Font Color</label>
                            <select id="LGBS-font-colortextarea">
                                <option value="white">White</option>
                                <option value="black" selected>Black</option>
                                <option value="red">Red</option>
                                <option value="blue">Blue</option>
                                <option value="green">Green</option>
                                <option value="yellow">Yellow</option>
                                <option value="orange">Orange</option>
                                <option value="purple">Purple</option>
                                <option value="gray">Gray</option>
                            </select>
                        </div>


                        <!-- Background Color -->
                        <div class="lgbs-control">
                            <label for="LGBS-bg-colortextarea">Background Color</label>

                            <select id="LGBS-bg-colortextarea">
                                <option value="white" selected>White</option>
                                <option value="black">Black</option>
                                <option value="red">Red</option>
                                <option value="blue">Blue</option>
                                <option value="green">Green</option>
                                <option value="yellow">Yellow</option>
                                <option value="orange">Orange</option>
                                <option value="purple">Purple</option>
                                <option value="gray">Gray</option>
                            </select>
                        </div>

                        <!-- Text Alignment -->
                        <div class="lgbs-control">
                            <label for="LGBS-text-aligntextarea">Text Align</label>
                            <select id="LGBS-text-aligntextarea">
                                <option value="">Default</option>
                                <option value="left">Left</option>
                                <option value="center">Center</option>
                                <option value="right">Right</option>
                                <option value="justify">Justify</option>
                            </select>
                        </div>


                        <!-- Margin -->
                        <div class="lgbs-control lgbs-grid-4">
                            <label>Margin (px)</label>
                            <input type="number" id="LGBS-margin-toptextarea" placeholder="Top">
                            <input type="number" id="LGBS-margin-righttextarea" placeholder="Right">
                            <input type="number" id="LGBS-margin-bottomtextarea" placeholder="Bottom">
                            <input type="number" id="LGBS-margin-lefttextarea" placeholder="Left">
                        </div>

                        <!-- Padding -->
                        <div class="lgbs-control lgbs-grid-4">
                            <label>Padding (px)</label>
                            <input type="number" id="LGBS-padding-toptextarea" placeholder="Top">
                            <input type="number" id="LGBS-padding-righttextarea" placeholder="Right">
                            <input type="number" id="LGBS-padding-bottomtextarea" placeholder="Bottom">
                            <input type="number" id="LGBS-padding-lefttextarea" placeholder="Left">
                        </div>

                    </div>

                    <button id="LGBS-apply-changes2">Apply</button>
                    <button id="remove-edit_class">Close</button>
                </div>

            </div>


        </div>

    </div>
    <?php
}


