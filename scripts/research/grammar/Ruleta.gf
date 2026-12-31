abstract Ruleta = {
 flags startcat = Message ;
 cat Message ; Actor ; Action ; Thing ; Shade ; Object ;
 fun
  Say : Actor -> Action -> Object -> Message ;
  Single, Several : Shade -> Thing -> Object ;
  Me, Us : Actor ;
  Buy, See : Action ;
  Dress, Boot, Book, Apple : Thing ;
  Red, White, Green : Shade ;
}
