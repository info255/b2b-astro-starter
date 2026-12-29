<?php
/**
 * Plugin Name: B2B Astro Headless Bridge
 * Description: Triggers Cloudflare Pages rebuilds when WordPress posts or OEM products are published/updated, protects the headless WP frontend with noindex, and optionally registers the "products" CPT in REST API.
 * Version: 1.0.0
 * Author: b2b-astro-starter
 * License: MIT
 */

if (!defined('ABSPATH')) {
    exit;
}

define('B2B_ASTRO_OPT_HOOK', 'b2b_astro_cf_deploy_hook');
define('B2B_ASTRO_OPT_NOINDEX', 'b2b_astro_headless_noindex');
define('B2B_ASTRO_OPT_CPT', 'b2b_astro_register_products_cpt');

/**
 * 1. Register optional OEM Products CPT (/wp-json/wp/v2/products)
 */
add_action('init', function () {
    $enable_cpt = get_option(B2B_ASTRO_OPT_CPT, '1');
    if ($enable_cpt !== '1') {
        return;
    }

    register_post_type('products', [
        'labels' => [
            'name'          => 'OEM Products',
            'singular_name' => 'OEM Product',
            'add_new_item'  => 'Add New OEM Product',
            'edit_item'     => 'Edit OEM Product',
        ],
        'public'             => true,
        'show_ui'            => true,
        'show_in_menu'       => true,
        'show_in_rest'       => true,
        'rest_base'          => 'products',
        'menu_icon'          => 'dashicons-hammer',
        'supports'           => ['title', 'editor', 'excerpt', 'thumbnail', 'custom-fields'],
        'has_archive'        => false,
        'rewrite'            => ['slug' => 'products', 'with_front' => false],
    ]);
});

/**
 * 2. Protect headless WP frontend from search engine indexing
 */
add_action('send_headers', function () {
    if (is_admin()) {
        return;
    }
    if (get_option(B2B_ASTRO_OPT_NOINDEX, '1') === '1') {
        header('X-Robots-Tag: noindex, nofollow', true);
    }
});

add_action('wp_head', function () {
    if (get_option(B2B_ASTRO_OPT_NOINDEX, '1') === '1') {
        echo "<meta name=\"robots\" content=\"noindex, nofollow\" />\n";
    }
}, 1);

/**
 * 3. Trigger Cloudflare Pages Deploy Hook with 10s debounce
 */
function b2b_astro_trigger_rebuild($force = false) {
    $hook_url = trim((string) get_option(B2B_ASTRO_OPT_HOOK, ''));
    if ($hook_url === '' || strpos($hook_url, 'https://api.cloudflare.com/') !== 0) {
        return new WP_Error('invalid_hook', 'Cloudflare Pages Deploy Hook URL is missing or invalid.');
    }

    if (!$force && get_transient('b2b_astro_rebuild_lock')) {
        return true;
    }
    set_transient('b2b_astro_rebuild_lock', 1, 10);

    $response = wp_remote_post($hook_url, [
        'timeout'  => 10,
        'blocking' => true,
        'body'     => wp_json_encode(['trigger' => 'wordpress_headless_bridge']),
        'headers'  => ['Content-Type' => 'application/json'],
    ]);

    if (is_wp_error($response)) {
        return $response;
    }

    update_option('b2b_astro_last_rebuild_at', gmdate('Y-m-d H:i:s') . ' UTC');
    return true;
}

add_action('transition_post_status', function ($new_status, $old_status, $post) {
    if (wp_is_post_revision($post->ID) || wp_is_post_autosave($post->ID)) {
        return;
    }
    if (!in_array($post->post_type, ['post', 'products'], true)) {
        return;
    }
    $was_published = ($old_status === 'publish');
    $is_published  = ($new_status === 'publish');

    if ($is_published || ($was_published && $new_status !== 'publish')) {
        b2b_astro_trigger_rebuild(false);
    }
}, 10, 3);

/**
 * 4. Admin Bar manual rebuild trigger & Settings page
 */
add_action('admin_bar_menu', function ($wp_admin_bar) {
    if (!current_user_can('manage_options')) {
        return;
    }
    $hook_url = trim((string) get_option(B2B_ASTRO_OPT_HOOK, ''));
    if ($hook_url === '') {
        return;
    }
    $url = wp_nonce_url(
        admin_url('admin-post.php?action=b2b_astro_manual_rebuild'),
        'b2b_astro_manual_rebuild_nonce'
    );
    $wp_admin_bar->add_node([
        'id'    => 'b2b-astro-rebuild',
        'title' => 'Rebuild Astro Site',
        'href'  => $url,
    ]);
}, 100);

add_action('admin_post_b2b_astro_manual_rebuild', function () {
    if (!current_user_can('manage_options')) {
        wp_die('Unauthorized');
    }
    check_admin_referer('b2b_astro_manual_rebuild_nonce');

    $result = b2b_astro_trigger_rebuild(true);
    $status = is_wp_error($result) ? 'error' : 'rebuilt';
    wp_safe_redirect(admin_url('options-general.php?page=b2b-astro-headless&status=' . $status));
    exit;
});

add_action('admin_menu', function () {
    add_options_page(
        'Astro Headless Bridge',
        'Astro Headless',
        'manage_options',
        'b2b-astro-headless',
        'b2b_astro_render_settings_page'
    );
});

add_action('admin_init', function () {
    register_setting('b2b_astro_settings_group', B2B_ASTRO_OPT_HOOK, [
        'type'              => 'string',
        'sanitize_callback' => 'esc_url_raw',
    ]);
    register_setting('b2b_astro_settings_group', B2B_ASTRO_OPT_NOINDEX, [
        'type'              => 'string',
        'sanitize_callback' => function ($val) {
            return $val === '1' ? '1' : '0';
        },
        'default' => '1',
    ]);
    register_setting('b2b_astro_settings_group', B2B_ASTRO_OPT_CPT, [
        'type'              => 'string',
        'sanitize_callback' => function ($val) {
            return $val === '1' ? '1' : '0';
        },
        'default' => '1',
    ]);
});

function b2b_astro_render_settings_page() {
    if (!current_user_can('manage_options')) {
        return;
    }
    $hook_url   = get_option(B2B_ASTRO_OPT_HOOK, '');
    $noindex    = get_option(B2B_ASTRO_OPT_NOINDEX, '1');
    $enable_cpt = get_option(B2B_ASTRO_OPT_CPT, '1');
    $last_at    = get_option('b2b_astro_last_rebuild_at', 'Never');
    $status     = isset($_GET['status']) ? sanitize_key($_GET['status']) : '';
    ?>
    <div class="wrap">
        <h1>B2B Astro Headless Bridge</h1>
        <?php if ($status === 'rebuilt') : ?>
            <div class="notice notice-success is-dismissible"><p>Cloudflare Pages rebuild triggered successfully.</p></div>
        <?php elseif ($status === 'error') : ?>
            <div class="notice notice-error is-dismissible"><p>Failed to trigger Cloudflare Pages rebuild. Check Deploy Hook URL.</p></div>
        <?php endif; ?>

        <form method="post" action="options.php">
            <?php settings_fields('b2b_astro_settings_group'); ?>
            <table class="form-table" role="presentation">
                <tr>
                    <th scope="row"><label for="b2b_astro_cf_deploy_hook">Cloudflare Pages Deploy Hook URL</label></th>
                    <td>
                        <input name="<?php echo esc_attr(B2B_ASTRO_OPT_HOOK); ?>" id="b2b_astro_cf_deploy_hook" type="url" class="regular-text code" value="<?php echo esc_attr($hook_url); ?>" placeholder="https://api.cloudflare.com/client/v4/pages/webhooks/deploy_hooks/..." />
                        <p class="description">Publishing or updating a post/product automatically calls this webhook (debounced 10s).</p>
                    </td>
                </tr>
                <tr>
                    <th scope="row">Headless noindex Guard</th>
                    <td>
                        <label>
                            <input type="checkbox" name="<?php echo esc_attr(B2B_ASTRO_OPT_NOINDEX); ?>" value="1" <?php checked($noindex, '1'); ?> />
                            Send <code>X-Robots-Tag: noindex, nofollow</code> and meta robots tag on this WordPress frontend (prevents duplicate indexing with your Astro domain).
                        </label>
                    </td>
                </tr>
                <tr>
                    <th scope="row">OEM Products CPT</th>
                    <td>
                        <label>
                            <input type="checkbox" name="<?php echo esc_attr(B2B_ASTRO_OPT_CPT); ?>" value="1" <?php checked($enable_cpt, '1'); ?> />
                            Register <code>products</code> custom post type with REST API endpoint <code>/wp-json/wp/v2/products</code>.
                        </label>
                    </td>
                </tr>
                <tr>
                    <th scope="row">Last Rebuild Triggered</th>
                    <td><code><?php echo esc_html($last_at); ?></code></td>
                </tr>
            </table>
            <?php submit_button('Save Bridge Settings'); ?>
        </form>
    </div>
    <?php
}
