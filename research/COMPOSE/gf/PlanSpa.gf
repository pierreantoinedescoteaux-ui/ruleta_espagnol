concrete PlanSpa of Plan = open SyntaxSpa, LexiconSpa, ParadigmsSpa, ExtendSpa in {
 lincat Message = Utt ; Actor = NP ; Act = V ; Item = NP ;
 oper
  plan : V -> VV = \v -> (mkVV v) ** {c2 = dative} ;
 lin
  Say who act obj = mkUtt (mkS (mkCl who (variants {
    mkVP (plan go_V) (mkVP (mkV2 (reflV act)) obj) ;
    mkVP (plan (reflV go_V)) (mkVP (mkV2 act) obj)
    }))) ;
  Me = variants {mkNP i_Pron ; mkNP (ProDrop i_Pron)} ;
  You = variants {mkNP youSg_Pron ; mkNP (ProDrop youSg_Pron)} ;
  Us = variants {mkNP we_Pron ; mkNP weFem_Pron ; mkNP (ProDrop we_Pron)} ;
  Put = mkV "poner" ;
  Remove = mkV "quitar" ;
  Try = mkV "probar" ;
  Boots = mkNP thePl_Det (mkN "bota" feminine) ;
  Dress = mkNP the_Det (mkCN white_A (mkN "vestido" masculine)) ;
  Gloves = mkNP thePl_Det (mkCN black_A (mkN "guante" masculine)) ;
  Coat = mkNP the_Det (mkCN red_A (mkN "abrigo" masculine)) ;
}
