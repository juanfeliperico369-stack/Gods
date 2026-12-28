package com.infinitetree.godofthegods;

import android.app.Activity;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/** God Of The Gods en Android: el juego entero (assets/index.html) a pantalla completa. Sin permisos ni red propia. */
public class MainActivity extends Activity {
    private static final int ABRIR = 7, GUARDAR = 8;
    WebView web;
    private ValueCallback<Uri[]> archivo;
    private String porGuardar;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        if ((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0) WebView.setWebContentsDebuggingEnabled(true);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= 28) getWindow().getAttributes().layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#14102b"));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setLongClickable(false);
        web.setOnLongClickListener(v -> true);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);
        s.setAllowContentAccess(false);
        s.setAllowFileAccess(false); // los recursos de la app (android_asset) se abren igual
        web.addJavascriptInterface(new Archivo(), "GotgArchivo");
        puentes();
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if ("https".equals(u.getScheme())) try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception e) { /* sin navegador */ }
                return true;
            }
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { recreate(); return true; }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (archivo != null) archivo.onReceiveValue(null);
                archivo = cb;
                try { startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), ABRIR); } catch (Exception e) { archivo = null; return false; }
                return true;
            }
        });
        setContentView(web);
        web.loadUrl("file:///android_asset/index.html");
    }

    /** La app de Google Play conecta aquí la tienda y los anuncios. */
    protected void puentes() { }

    /** El jugador elige dónde queda su partida: es suya. */
    final class Archivo {
        @JavascriptInterface public void exportar(String nombre, String texto) {
            if (nombre == null || texto == null || !nombre.matches("GodOfTheGods-[a-z0-9-]{1,40}\\.json") || texto.length() > 5_000_000) return;
            runOnUiThread(() -> {
                porGuardar = texto;
                try { startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE, nombre), GUARDAR); } catch (Exception e) { porGuardar = null; }
            });
        }
    }

    @Override protected void onActivityResult(int q, int r, Intent d) {
        super.onActivityResult(q, r, d);
        Uri u = r == RESULT_OK && d != null ? d.getData() : null;
        if (q == ABRIR && archivo != null) { archivo.onReceiveValue(u == null ? null : new Uri[]{ u }); archivo = null; }
        if (q == GUARDAR) {
            if (u != null && porGuardar != null) try (OutputStream o = getContentResolver().openOutputStream(u)) { o.write(porGuardar.getBytes(StandardCharsets.UTF_8)); } catch (Exception e) { /* el jugador puede repetirlo */ }
            porGuardar = null;
        }
    }

    // «Atrás» hace lo mismo que Escape; si la portada está abierta, sale
    @Override public void onBackPressed() {
        web.evaluateJavascript("(function(){if(!window.GOTG||document.querySelector('.portada'))return 0;var m=document.querySelector('.menu');if(m)return 0;document.dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',bubbles:true}));return 1})()", v -> { if (!"1".equals(v)) moveTaskToBack(true); });
    }

    @Override public void onWindowFocusChanged(boolean f) {
        super.onWindowFocusChanged(f);
        if (!f) return;
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) { c.hide(WindowInsets.Type.systemBars()); c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE); }
        } else getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    @Override protected void onPause() { super.onPause(); web.onPause(); web.pauseTimers(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); web.resumeTimers(); }
    @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }
}
