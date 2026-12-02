package br.carbook.app;

import android.content.*;
import android.app.job.*;
import android.security.keystore.*;
import android.util.Base64;
import org.json.JSONObject;
import javax.crypto.*;
import javax.crypto.spec.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.io.*;
import java.security.*;
import java.util.*;

public final class BackupStore {
    static final int JOB_ID=8006;
    private static final String KEY="carbook-backup-password-v1";
    private static final int ITERATIONS=210000;
    static SharedPreferences prefs(Context c){return c.getSharedPreferences("carbook-backup",0);}
    static byte[] random(int n){byte[] b=new byte[n];new SecureRandom().nextBytes(b);return b;}
    static String b64(byte[] b){return Base64.encodeToString(b,Base64.NO_WRAP);}
    static byte[] bytes(String s){return s.getBytes(StandardCharsets.UTF_8);}
    static SecretKey wrappingKey() throws Exception {
        KeyStore ks=KeyStore.getInstance("AndroidKeyStore");ks.load(null);
        if(!ks.containsAlias(KEY)){
            KeyGenerator g=KeyGenerator.getInstance("AES","AndroidKeyStore");
            g.init(new KeyGenParameterSpec.Builder(KEY,KeyProperties.PURPOSE_ENCRYPT|KeyProperties.PURPOSE_DECRYPT)
                .setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE).build());g.generateKey();
        }
        return (SecretKey)ks.getKey(KEY,null);
    }
    static String password(Context c)throws Exception{
        String stored=prefs(c).getString("wrapped","");if(stored.isEmpty())throw new Exception("Configure a senha de recuperação.");
        JSONObject o=new JSONObject(stored);Cipher cipher=Cipher.getInstance("AES/GCM/NoPadding");
        cipher.init(Cipher.DECRYPT_MODE,wrappingKey(),new GCMParameterSpec(128,Base64.decode(o.getString("iv"),Base64.DEFAULT)));
        return new String(cipher.doFinal(Base64.decode(o.getString("data"),Base64.DEFAULT)),StandardCharsets.UTF_8);
    }
    static synchronized String configure(Context c,String pass,String time){try{
        if(!time.matches("([01][0-9]|2[0-3]):[0-5][0-9]"))return "Horário inválido.";
        SharedPreferences.Editor edit=prefs(c).edit();
        if(!pass.isEmpty()){
            if(pass.length()<10||pass.length()>512)return "Use uma senha de 10 a 512 caracteres.";
            Cipher cipher=Cipher.getInstance("AES/GCM/NoPadding");cipher.init(Cipher.ENCRYPT_MODE,wrappingKey());
            String wrapped=new JSONObject().put("iv",b64(cipher.getIV())).put("data",b64(cipher.doFinal(bytes(pass)))).toString();
            edit.putString("wrapped",wrapped).remove("lastHash");
        }else{password(c);}
        if(!edit.putString("time",time).commit())return "Não foi possível salvar configuração.";
        schedule(c);return "ok";
    }catch(Exception e){return "Configure novamente a senha de recuperação.";}}
    static SecretKey derive(String pass,byte[] salt)throws Exception{
        PBEKeySpec spec=new PBEKeySpec(pass.toCharArray(),salt,ITERATIONS,256);
        try{return new SecretKeySpec(SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).getEncoded(),"AES");}finally{spec.clearPassword();}
    }
    static String encrypt(String state,String pass)throws Exception{
        byte[] salt=random(16),iv=random(12);Cipher cipher=Cipher.getInstance("AES/GCM/NoPadding");
        cipher.init(Cipher.ENCRYPT_MODE,derive(pass,salt),new GCMParameterSpec(128,iv));cipher.updateAAD(bytes("CarBook backup v1"));
        return new JSONObject().put("format","carbook.encrypted").put("version",1).put("kdf","PBKDF2-HMAC-SHA256")
          .put("iterations",ITERATIONS).put("salt",b64(salt)).put("iv",b64(iv)).put("data",b64(cipher.doFinal(bytes(state)))).toString();
    }
    static String decrypt(String text,String pass)throws Exception{
        if(text.length()>16000000||pass.length()>512)throw new Exception();JSONObject o=new JSONObject(text);
        if(!"carbook.encrypted".equals(o.getString("format"))||o.getInt("version")!=1||o.getInt("iterations")!=ITERATIONS||!"PBKDF2-HMAC-SHA256".equals(o.getString("kdf")))throw new Exception();
        byte[] salt=Base64.decode(o.getString("salt"),Base64.DEFAULT),iv=Base64.decode(o.getString("iv"),Base64.DEFAULT);
        if(salt.length!=16||iv.length!=12)throw new Exception();Cipher cipher=Cipher.getInstance("AES/GCM/NoPadding");
        cipher.init(Cipher.DECRYPT_MODE,derive(pass,salt),new GCMParameterSpec(128,iv));cipher.updateAAD(bytes("CarBook backup v1"));
        return new String(cipher.doFinal(Base64.decode(o.getString("data"),Base64.DEFAULT)),StandardCharsets.UTF_8);
    }
    static void atomic(File f,String text)throws Exception{
        File dir=f.getParentFile();if(!dir.isDirectory()&&!dir.mkdirs())throw new IOException();
        File tmp=new File(dir,f.getName()+".tmp");
        try(FileOutputStream out=new FileOutputStream(tmp)){out.write(bytes(text));out.getFD().sync();}
        Files.move(tmp.toPath(),f.toPath(),StandardCopyOption.REPLACE_EXISTING,StandardCopyOption.ATOMIC_MOVE);
    }
    static synchronized boolean snapshot(Context c,String name){try{
        String data=c.getSharedPreferences("carbook-data",0).getString("motorlife001","");if(data.isEmpty())return true;
        atomic(new File(c.getFilesDir(),"safety/"+name+".json"),data);return true;
    }catch(Exception e){return false;}}
    static synchronized String backup(Context c,boolean force)throws Exception{
        String data=c.getSharedPreferences("carbook-data",0).getString("motorlife001","");if(data.isEmpty())throw new Exception("Sem dados para backup.");
        String hash=b64(MessageDigest.getInstance("SHA-256").digest(bytes(data)));
        if(!force&&hash.equals(prefs(c).getString("lastHash","")))return null;
        String encrypted=encrypt(data,password(c));
        atomic(new File(c.getFilesDir(),"backups/latest.carbook"),encrypted);
        if(!prefs(c).edit().putString("lastHash",hash).putLong("lastLocal",System.currentTimeMillis()).remove("lastError").commit())throw new IOException();
        return encrypted;
    }
    static void schedule(Context c){
        if(!prefs(c).contains("wrapped"))return;
        String[] t=prefs(c).getString("time","06:00").split(":");Calendar now=Calendar.getInstance(),next=(Calendar)now.clone();
        next.set(Calendar.HOUR_OF_DAY,Integer.parseInt(t[0]));next.set(Calendar.MINUTE,Integer.parseInt(t[1]));next.set(Calendar.SECOND,0);next.set(Calendar.MILLISECOND,0);
        if(!next.after(now))next.add(Calendar.DATE,1);
        JobScheduler scheduler=c.getSystemService(JobScheduler.class);
        scheduler.schedule(new JobInfo.Builder(JOB_ID,new ComponentName(c,BackupJob.class)).setMinimumLatency(next.getTimeInMillis()-now.getTimeInMillis()).setPersisted(true).build());
    }
    static String status(Context c){try{return new JSONObject().put("configured",prefs(c).contains("wrapped")).put("lastLocal",prefs(c).getLong("lastLocal",0)).put("lastExport",prefs(c).getLong("lastExport",0)).put("lastError",prefs(c).getBoolean("lastError",false)).put("emailAutomatic",false).toString();}catch(Exception e){return "{}";}}
}
