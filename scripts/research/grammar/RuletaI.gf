incomplete concrete RuletaI of Ruleta = open Syntax, Lexicon in {
 lincat Message = Utt ; Actor = NP ; Action = V2 ; Thing = N ; Shade = A ; Object = NP ;
 lin
  Say who what obj = mkUtt (mkS (mkCl who what obj)) ;
  Single shade item = mkNP the_Det (mkCN shade item) ;
  Several shade item = mkNP thePl_Det (mkCN shade item) ;
  Me = mkNP i_Pron ;
  Us = mkNP we_Pron ;
  Buy = buy_V2 ;
  See = see_V2 ;
  Book = book_N ;
  Apple = apple_N ;
  Red = red_A ;
  White = white_A ;
  Green = green_A ;
}
