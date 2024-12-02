
import frappe


@frappe.whitelist(allow_guest=True)
def get_item_groups():
    """Fetch item categories and item counts."""
    item_groups = frappe.db.sql("""
        SELECT 
            ig.name AS category_id,
            ig.item_group_name AS category_name,
            COUNT(i.name) AS item_count
        FROM 
            `tabItem Group` ig
        LEFT JOIN 
            `tabItem` i ON i.item_group = ig.name
      
        GROUP BY 
            ig.name, ig.item_group_name
        ORDER BY 
            ig.item_group_name
    """, as_dict=True)
    
    return item_groups


@frappe.whitelist(allow_guest=True)
def get_item_brands(search_term=None):
    """Fetch item brands and item counts, with optional search filter."""
    if search_term:
        search_term = f"%{search_term}%"
        query = """
            SELECT 
                ib.name AS brand_id,
                ib.brand AS brand_name,  -- Corrected this field name to 'brand'
                COUNT(i.name) AS item_count
            FROM 
                `tabBrand` ib
            LEFT JOIN 
                `tabItem` i ON i.brand = ib.name
            WHERE 
                 ib.brand LIKE %s  -- Adjusted this field name to 'brand'
            GROUP BY 
                ib.name, ib.brand
            ORDER BY 
                ib.brand
        """
        item_brands = frappe.db.sql(query, values=(search_term,), as_dict=True)
    else:
        query = """
            SELECT 
                ib.name AS brand_id,
                ib.brand AS brand_name,  -- Corrected this field name to 'brand'
                COUNT(i.name) AS item_count
            FROM 
                `tabBrand` ib
            LEFT JOIN 
                `tabItem` i ON i.brand = ib.name
            
            GROUP BY 
                ib.name, ib.brand
            ORDER BY 
                ib.brand
        """
        item_brands = frappe.db.sql(query, as_dict=True)

    return item_brands





@frappe.whitelist(allow_guest=True)
def get_price_lists():
    
    price_lists = frappe.get_all('Price List', fields=['name', 'currency', 'enabled'])

    response = []
    for price_list in price_lists:
        response.append({
            'price_list_id': price_list['name'],
            'price_list_name': frappe.get_value('Price List', price_list['name'], 'price_list_name'),
            'currency': price_list['currency'],
            'validity': None,
            'enabled': price_list['enabled']
        })
    return response



@frappe.whitelist(allow_guest=True)
def get_item_list(category_id=None, brand_id=None, price_list_id=None, page=1, page_size=20):
    try:
        page = int(page)
    except ValueError:
        page = 1 

    try:
        page_size = int(page_size)
    except ValueError:
        page_size = 20  

    start = (page - 1) * page_size
    limit = page_size
    
    filters = ["i.custom_show_in_rental_screen = 1"]  # Filter for items with 'Show in Rental' checked
    
    if category_id:
        filters.append(f"i.item_group = '{category_id}'")
    if brand_id:
        filters.append(f"i.brand = '{brand_id}'")
    if price_list_id:
        filters.append(f"ip.price_list = '{price_list_id}'")

    where_clause = " AND ".join(filters)

    query = f"""
        SELECT 
            i.name AS item_id,
            i.item_name,
            i.image AS item_image,
            i.description AS item_description,
            ip.price_list_rate AS price,
            pl.price_list_name,
            b.name AS brand_name,
            ig.name AS category_name
        FROM 
            `tabItem` i
        LEFT JOIN 
            `tabItem Price` ip ON ip.item_code = i.name
        LEFT JOIN 
            `tabPrice List` pl ON pl.name = ip.price_list
        LEFT JOIN 
            `tabBrand` b ON b.name = i.brand  -- Join with tabBrand to get the brand name
        LEFT JOIN 
            `tabItem Group` ig ON ig.name = i.item_group  -- Join with tabItem Group to get the category name
        WHERE 
            {where_clause}
        ORDER BY 
            i.item_name ASC  -- Sort alphabetically by item name
        LIMIT 
            {start}, {limit}
    """
    
    print(f"Running query: {query}")

    items = frappe.db.sql(query, as_dict=True)

    print(f"Query Result: {items}")
    
    return items


