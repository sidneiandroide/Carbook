package br.carbook.app;
import android.app.*;
import android.os.Bundle;
import android.content.Intent;
import android.webkit.WebView;
import android.view.ViewGroup;
import java.util.concurrent.*;

public class SmokeInstrumentation extends Instrumentation {
    private String phase;
    @Override public void onCreate(Bundle args) { super.onCreate(args); phase = args.getString("phase", "write"); start(); }
    private WebView findWebView(android.view.View v) {
        if (v instanceof WebView) return (WebView)v;
        if (v instanceof ViewGroup) {
            ViewGroup group = (ViewGroup)v;
            for (int i=0; i<group.getChildCount(); i++) {
                WebView found = findWebView(group.getChildAt(i));
                if (found != null) return found;
            }
        }
        return null;
    }
    private String js(Activity a, String code) throws Exception {
        android.util.Log.i("CarBookTest", "Evaluating: " + code);
        CountDownLatch latch = new CountDownLatch(1);
        String[] result = new String[1];
        runOnMainSync(() -> findWebView(a.findViewById(android.R.id.content)).evaluateJavascript(code, value -> { result[0] = value; latch.countDown(); }));
        if (!latch.await(45, TimeUnit.SECONDS)) throw new Exception("JavaScript timeout: " + code);
        android.util.Log.i("CarBookTest", "Result: " + result[0]);
        return result[0];
    }
    private void check(boolean ok, String message) throws Exception { if (!ok) throw new Exception(message); }
    @Override public void onStart() {
        Bundle result = new Bundle();
        try {
            Activity a = startActivitySync(new Intent(getTargetContext(), MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
            boolean loaded = false;
            for (int i=0; i<100; i++) {
                if ("true".equals(js(a, "typeof render === 'function' && document.querySelectorAll('#nav button').length === 6"))) { loaded=true; break; }
                Thread.sleep(100);
            }
            check(loaded, "App did not load");
            check(a.getRequestedOrientation()==1, "Portrait not configured");
            check("true".equals(js(a, "typeof CarBookAndroid.exportBackup === 'function'")), "Backup bridge missing");
            if ("write".equals(phase)) {
                check("true".equals(js(a,"(()=>{for(let p=0;p<6;p++){go(p);if(!app.innerHTML)return false}go(0);return document.querySelectorAll('.tile').length===9})()")), "Navigation failed");
                check("true".equals(js(a,"(()=>{editKm();let f=dlg.querySelector('form');f.k.value='190123';f.requestSubmit();return state.km===190123&&!dlg.open})()")),"Odometer save failed");
                check("true".equals(js(a,"(()=>{record(2,2);let f=document.querySelector('#rf');f.elements.cost.value='345.67';f.elements.note.value='APK update test';f.requestSubmit();return state.records.at(-1).cost===345.67})()")),"Service save failed");
                check("true".equals(js(a,"(()=>{go(5);document.querySelector('#vn').value='CarBook update test';settings();return JSON.parse(localStorage.getItem('motorlife001')).name==='CarBook update test'})()")),"Profile save failed");
            } else {
                check("true".equals(js(a,"state.name==='CarBook update test' && state.km===190123 && state.records.at(-1).note==='APK update test'")),"Data lost after update");
                check("true".equals(js(a,"(()=>{go(0);let image=document.querySelector('.hero');return image.complete && image.naturalWidth>0 && getComputedStyle(image).objectFit==='contain'})()")), "Car image failed");
            }
            result.putString("stream", "CARBOOK_TEST_OK: " + phase + "\n");
            runOnMainSync(a::finish);
            finish(Activity.RESULT_OK, result);
        } catch (Throwable e) { result.putString("stream", "CARBOOK_TEST_FAILED: " + e + "\n"); finish(Activity.RESULT_CANCELED,result); }
    }
}
