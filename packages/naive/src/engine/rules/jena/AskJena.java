// Asks Apache Jena's SHACL engine. In: lines of id, graph and rules, the last two in base64. Out: the id, then `rule record` for each finding.
import java.io.*; import java.util.*; import org.apache.jena.graph.*; import org.apache.jena.riot.*; import org.apache.jena.shacl.*; import org.apache.jena.sparql.graph.GraphFactory;
public class AskJena {
  static Graph read(String b64) { Graph g = GraphFactory.createDefaultGraph(); RDFParser.source(new ByteArrayInputStream(Base64.getDecoder().decode(b64))).lang(Lang.TURTLE).parse(g); return g; }
  public static void main(String[] a) throws Exception {
    var in = new BufferedReader(new InputStreamReader(System.in, "UTF-8"));
    for (String l; (l = in.readLine()) != null;) { var p = l.split("\t", -1); var out = new StringBuilder(p[0]); var r = ShaclValidator.get().validate(Shapes.parse(read(p[2])), read(p[1])); for (var e : r.getEntries()) out.append('\t').append(e.source().getURI()).append(' ').append(e.focusNode().getURI()); System.out.println(out); } } }
