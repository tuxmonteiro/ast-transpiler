import Helpers;

class MyClass {
    public void mainFeature(object  message) {
        List<object> ar = new ArrayList<Object>(Arrays.asList(new BigDecimal("1"), new BigDecimal("2"), new BigDecimal("3")));
        Collections.reverse((List<Object>)ar);
        System.out.println(ar);
        System.out.println("Hello! I'm inside main class:" + message);
        nonTranspilableFeature(); // invoke non-transpilable code here normally
    }

    public object convertToInt(object  number) {
        object conversion = Integer.parseInt(number);
        return conversion;
    }
}
