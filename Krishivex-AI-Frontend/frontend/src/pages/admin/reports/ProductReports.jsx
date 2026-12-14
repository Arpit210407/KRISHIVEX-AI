import React, { useEffect, useMemo, useState } from "react";
import api from "../../../services/api";
import {
  Package,
  Search,
  RefreshCcw,
  Eye,
  Trash2,
} from "lucide-react";

function ProductReports() {

  const [loading, setLoading] = useState(true);

  const [products, setProducts] = useState([]);

  const [search, setSearch] = useState("");

  const [page, setPage] = useState(1);

  const pageSize = 10;

  useEffect(() => {

    loadProducts();

  }, []);

  const loadProducts = async () => {

    try {

      setLoading(true);

      const { data } = await api.get(
        "/admin/reports/products"
      );

      setProducts(
        data.products ||
        data.data ||
        []
      );

    }

    catch(err){

      console.error(err);

    }

    finally{

      setLoading(false);

    }

  };

  const filteredProducts = useMemo(()=>{

    const keyword =
      search.toLowerCase();

    return products.filter((product)=>

      product.name
        ?.toLowerCase()
        .includes(keyword)

      ||

      product.category
        ?.toLowerCase()
        .includes(keyword)

      ||

      product.seller
        ?.name
        ?.toLowerCase()
        .includes(keyword)

    );

  },[
    products,
    search
  ]);

  const totalPages = Math.max(

    1,

    Math.ceil(

      filteredProducts.length /

      pageSize

    )

  );

  const currentProducts =
    filteredProducts.slice(

      (page-1)*pageSize,

      page*pageSize

    );

  const deleteProduct =
  async(id)=>{

    if(
      !window.confirm(
        "Delete this product?"
      )
    ){

      return;

    }

    try{

      await api.delete(

        `/products/${id}`

      );

      loadProducts();

    }

    catch(error){

      console.error(error);

    }

  };

  if(loading){

    return(

      <div className="loading">

        Loading Products...

      </div>

    );

  }

  return(

    <div className="product-report">

      <div className="report-header">

        <div>

          <h2>

            Product Reports

          </h2>

          <p>

            Total Products :

            {products.length}

          </p>

        </div>

        <button

          className="refresh-btn"

          onClick={loadProducts}

        >

          <RefreshCcw size={18}/>

          Refresh

        </button>

      </div>

      <div className="search-box">

        <Search size={18}/>

        <input

          type="text"

          placeholder="Search Product..."

          value={search}

          onChange={(e)=>

            setSearch(

              e.target.value

            )

          }

        />

      </div>

      <div className="table-wrapper">

        <table>

          <thead>

            <tr>

              <th>Image</th>

              <th>Name</th>

              <th>Category</th>

              <th>Seller</th>

              <th>Price</th>

              <th>Stock</th>

              <th>Rating</th>

              <th>Action</th>

            </tr>

          </thead>

          <tbody>

          {

            currentProducts.length===0

            ?

            (

              <tr>

                <td

                  colSpan="8"

                >

                  No Products Found

                </td>

              </tr>

            )

            :

            currentProducts.map(

              (product)=>(

                <tr

                  key={product._id}

                >

                  <td>

                    <img

                      src={

                        product.images?.[0]

                        ||

                        "/no-image.png"

                      }

                      alt=""

                      className="product-thumb"

                    />

                  </td>

                  <td>

                    {product.name}

                  </td>

                  <td>

                    {product.category}

                  </td>

                  <td>

                    {

                      product.seller?.name ||

                      "-"

                    }

                  </td>

                  <td>

                    ₹{product.price}

                  </td>

                  <td>

                    {product.stock}

                  </td>

                  <td>

                    ⭐

                    {

                      product.rating ||

                      0

                    }

                  </td>

                  <td>

                    <div className="table-actions">

                      <button

                        className="icon-btn"

                      >

                        <Eye size={18}/>

                      </button>

                      <button

                        className="icon-btn danger"

                        onClick={()=>

                          deleteProduct(

                            product._id

                          )

                        }

                      >

                        <Trash2 size={18}/>

                      </button>

                    </div>

                  </td>

                </tr>

              )

            )

          }

          </tbody>

        </table>

      </div>

      <div className="pagination">

        <button

          disabled={page===1}

          onClick={()=>

            setPage(page-1)

          }

        >

          Previous

        </button>

        <span>

          Page {page}

          {" "}of{" "}

          {totalPages}

        </span>

        <button

          disabled={

            page===totalPages

          }

          onClick={()=>

            setPage(page+1)

          }

        >

          Next

        </button>

      </div>

    </div>

  );

}

export default ProductReports;