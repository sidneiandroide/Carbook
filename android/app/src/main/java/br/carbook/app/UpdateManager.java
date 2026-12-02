package br.carbook.app;

import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.provider.Settings;
import org.json.*;
import java.net.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Arrays;
import java.util.concurrent.atomic.AtomicBoolean;

/** Public release metadata only. No token, credentials or private state leaves the app. */
final class UpdateManager {
    interface Reply {void send(JSONObject result);}
    private final Activity activity;
    private final Reply reply;
    private JSONObject candidate;
    private final AtomicBoolean busy=new AtomicBoolean(false);
    UpdateManager(Activity a,Reply r){activity=a;reply=r;}
    private void result(String text,boolean available){try{reply.send(new JSONObject().put("message",text).put("available",available));}catch(Exception ignored){}}
    private static boolean allowed(URL u){String h=u.getHost();return "https".equals(u.getProtocol())&&("api.github.com".equals(h)||"github.com".equals(h)||"release-assets.githubusercontent.com".equals(h)||"objects.githubusercontent.com".equals(h));}
    static byte[] read(String address,int maximum)throws Exception{
        URL u=new URL(address);
        for(int n=0;n<6;n++){
            if(!allowed(u))throw new IOException("Untrusted URL");
            HttpURLConnection c=(HttpURLConnection)u.openConnection();c.setConnectTimeout(15000);c.setReadTimeout(30000);c.setInstanceFollowRedirects(false);c.setRequestProperty("User-Agent","CarBook/0.0.9");
            try{
                int code=c.getResponseCode();if(code>=300&&code<400){String next=c.getHeaderField("Location");if(next==null)throw new IOException();u=new URL(u,next);continue;}
                if(code==404)throw new FileNotFoundException();if(code!=200||c.getContentLengthLong()>maximum)throw new IOException();
                try(InputStream in=c.getInputStream();ByteArrayOutputStream out=new ByteArrayOutputStream()){byte[] b=new byte[8192];int k;while((k=in.read(b))!=-1){if(out.size()+k>maximum)throw new IOException();out.write(b,0,k);}return out.toByteArray();}
            }finally{c.disconnect();}
        }throw new IOException("Too many redirects");
    }
    void check(){if(!busy.compareAndSet(false,true))return;new Thread(()->{try{
        candidate=null;
        JSONObject release=new JSONObject(new String(read("https://api.github.com/repos/sidneiandroide/Carbook/releases/latest",1024*1024),StandardCharsets.UTF_8));
        if(release.optBoolean("draft")||release.optBoolean("prerelease"))throw new IOException();
        String tag=release.getString("tag_name");if(!tag.matches("REV[0-9]{3,6}"))throw new IOException();
        int version=Integer.parseInt(tag.substring(3));int current=activity.getPackageManager().getPackageInfo(activity.getPackageName(),0).versionCode;
        if(version<=current){result("Você já tem a versão publicada mais recente.",false);return;}
        String name="CarBook_"+tag+".apk",apk=null,sha=null;JSONArray assets=release.getJSONArray("assets");
        for(int i=0;i<assets.length();i++){JSONObject x=assets.getJSONObject(i);if(name.equals(x.getString("name")))apk=x.getString("browser_download_url");if((name+".sha256").equals(x.getString("name")))sha=x.getString("browser_download_url");}
        if(apk==null||sha==null)throw new IOException();
        String prefix="https://github.com/sidneiandroide/Carbook/releases/download/"+tag+"/";
        if(!apk.startsWith(prefix)||!sha.startsWith(prefix))throw new IOException();
        candidate=new JSONObject().put("apk",apk).put("sha",sha).put("version",version);
        String notes=release.optString("body","");if(notes.length()>2500)notes=notes.substring(0,2500);
        result(tag+" disponível.\n"+notes,true);
    }catch(FileNotFoundException e){result("Ainda não há versão publicada no canal de atualização. Use o APK entregue diretamente.",false);}catch(Exception e){result("Não foi possível verificar. Confira sua conexão e tente novamente.",false);}finally{busy.set(false);}}).start();}
    void install(){if(!busy.compareAndSet(false,true))return;new Thread(()->{File file=new File(activity.getCacheDir(),"shared/CarBook_update.apk");try{
        JSONObject c=candidate;if(c==null)throw new IOException();
        String expected=new String(read(c.getString("sha"),2048),StandardCharsets.UTF_8).trim().split("\\s+")[0];if(!expected.matches("[a-fA-F0-9]{64}"))throw new IOException();
        byte[] bytes=read(c.getString("apk"),30*1024*1024);StringBuilder hash=new StringBuilder();for(byte b:MessageDigest.getInstance("SHA-256").digest(bytes))hash.append(String.format("%02x",b));if(!expected.equalsIgnoreCase(hash.toString()))throw new IOException();
        file.getParentFile().mkdirs();try(FileOutputStream out=new FileOutputStream(file)){out.write(bytes);out.getFD().sync();}
        PackageManager pm=activity.getPackageManager();PackageInfo remote=pm.getPackageArchiveInfo(file.getAbsolutePath(),PackageManager.GET_SIGNATURES),local=pm.getPackageInfo(activity.getPackageName(),PackageManager.GET_SIGNATURES);
        if(remote==null||!local.packageName.equals(remote.packageName)||remote.versionCode!=c.getInt("version")||remote.versionCode<=local.versionCode||remote.signatures==null||remote.signatures.length!=1||local.signatures.length!=1||!Arrays.equals(remote.signatures[0].toByteArray(),local.signatures[0].toByteArray()))throw new IOException();
        if(!BackupStore.snapshot(activity,"before-apk-update"))throw new IOException();
        if(!pm.canRequestPackageInstalls()){
            result("Autorize o CarBook a instalar atualizações e depois toque novamente em baixar e instalar.",true);
            activity.runOnUiThread(()->{try{activity.startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,Uri.parse("package:"+activity.getPackageName())));}catch(Exception e){result("Abra as permissões de instalação nas configurações do Android.",true);}});return;
        }
        activity.runOnUiThread(()->{try{Uri uri=Uri.parse("content://br.carbook.app.backup/CarBook_update.apk");Intent intent=new Intent(Intent.ACTION_VIEW).setDataAndType(uri,"application/vnd.android.package-archive").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);intent.setClipData(android.content.ClipData.newRawUri("CarBook update",uri));activity.startActivity(intent);result("APK verificado. Confirme a instalação na tela do Android.",false);}catch(Exception e){result("Não foi possível abrir o instalador do Android.",false);}});
    }catch(Exception e){file.delete();result("Atualização interrompida: arquivo, versão, assinatura ou cópia de segurança não pôde ser validado.",false);}finally{busy.set(false);}}).start();}
}
