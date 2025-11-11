import Helpers;

class MyClass
{
    public void mainFeature(Object message)
    {
        Object ar = new ArrayList<Object>() {{ add(1); add(2); add(3); }};
        ar = Collections.reverse(ar);
        System.out.println(ar);
        System.out.println(add("Hello! I'm inside main class:", message));
        nonTranspilableFeature(); // invoke non-transpilable code here normally
    }

    public Object convertToInt(Object number)
    {
        Object conversion = Integer.parseInt(number);
        return conversion;
    }
}
