abstract Plan = {
 flags startcat = Message ;
 cat Message ; Actor ; Act ; Item ;
 fun
  Say : Actor -> Act -> Item -> Message ;
  Me, You, Us : Actor ;
  Put, Remove, Try : Act ;
  Boots, Dress, Gloves, Coat : Item ;
}
