import {initializeApp} from '../vendor/firebase/firebase-app.js';
import {initializeAuth,indexedDBLocalPersistence,browserPopupRedirectResolver,GoogleAuthProvider,
  OAuthProvider,signInWithPopup,onAuthStateChanged,signOut} from '../vendor/firebase/firebase-auth.js';
import {getFirestore,doc,collection,getDoc,setDoc,deleteDoc,Bytes,runTransaction} from '../vendor/firebase/firebase-firestore-lite.js';
import {checkedEntries,problem} from './backup-data.js';

export function provider(config){
  const app=initializeApp(config,'ruleta-backup');
  const auth=initializeAuth(app,{persistence:indexedDBLocalPersistence});
  const db=getFirestore(app);
  return {
    listen:fn=>onAuthStateChanged(auth,fn),
    signIn:apple=>{
      const service=apple?new OAuthProvider('apple.com'):new GoogleAuthProvider();
      if(apple)service.addScope('email');
      else service.setCustomParameters({prompt:'select_account'});
      return signInWithPopup(auth,service,browserPopupRedirectResolver);
    },
    signOut:()=>signOut(auth),
    vault(uid){
      const root=doc(db,'ruleta',uid);
      const snapshots=collection(root,'snapshots');
      const copy=id=>doc(snapshots,id);
      const read=snap=>checkedEntries(snap.exists()?snap.data().entries:[]);
      return {
        newId:()=>doc(snapshots).id,
        list:async()=>read(await getDoc(root)),
        put:(id,payload)=>setDoc(copy(id),{format:payload.format,body:Bytes.fromUint8Array(payload.bytes)}),
        async get(id){
          const data=(await getDoc(copy(id))).data();
          if(!data?.body?.toUint8Array)throw problem('invalid');
          return {format:data.format,bytes:data.body.toUint8Array()};
        },
        drop:id=>deleteDoc(copy(id)),
        commit:(expected,entries,expired,current)=>runTransaction(db,async tx=>{
          const head=read(await tx.get(root))[0];
          if((head?.id||null)!==expected)throw problem('conflict');
          if(!current())throw problem('changed');
          tx.set(root,{entries});
          for(const row of expired)tx.delete(copy(row.id));
        })
      };
    }
  };
}
