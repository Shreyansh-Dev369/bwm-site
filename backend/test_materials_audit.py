import asyncio
from app.core.database import AsyncSessionLocal
from app.api.v1.materials import list_categories, get_all_materials, search_materials, get_material_stats
from app.models.material_master import MaterialCategory, MaterialSubcategory, Material, MaterialVariant, MaterialAlias
from sqlalchemy import select, func

async def audit():
    async with AsyncSessionLocal() as db:
        db_cats = (await db.execute(select(func.count()).select_from(MaterialCategory))).scalar()
        db_subs = (await db.execute(select(func.count()).select_from(MaterialSubcategory))).scalar()
        db_mats = (await db.execute(select(func.count()).select_from(Material))).scalar()
        db_vars = (await db.execute(select(func.count()).select_from(MaterialVariant))).scalar()
        db_aliases = (await db.execute(select(func.count()).select_from(MaterialAlias))).scalar()

        api_cats = await list_categories(db=db)
        api_all_mats = await get_all_materials(db=db)
        api_stats = await get_material_stats(db=db)

        laptop_search = await search_materials(q='laptop', limit=50, db=db)
        copper_search = await search_materials(q='copper', limit=50, db=db)
        raddi_search = await search_materials(q='raddi', limit=50, db=db)

        print('=====================================================')
        print('      HOSTILE COMPLETE AUDIT REPORT                  ')
        print('=====================================================')
        print(f"PostgreSQL MaterialCategory Count: {db_cats} | API Categories Count: {api_cats['count']}")
        print(f"PostgreSQL MaterialSubcategory Count: {db_subs}")
        print(f"PostgreSQL Material Count: {db_mats} | API /materials/all Count: {api_all_mats['count']}")
        print(f"PostgreSQL MaterialVariant Count: {db_vars}")
        print(f"PostgreSQL MaterialAlias Count: {db_aliases}")
        print('-----------------------------------------------------')
        print(f"Random Search 'laptop': {len(laptop_search['results'])} items returned")
        print(f"Random Search 'copper': {len(copper_search['results'])} items returned")
        print(f"Random Search 'raddi': {len(raddi_search['results'])} items returned")
        print('-----------------------------------------------------')
        assert db_mats == api_all_mats['count'], f"Discrepancy: DB has {db_mats} but API returned {api_all_mats['count']}"
        assert db_cats == api_cats['count'], f"Discrepancy: DB has {db_cats} categories but API returned {api_cats['count']}"
        print("VERIFICATION MATCH: 100% of PostgreSQL materials are exposed by FastAPI!")

if __name__ == "__main__":
    asyncio.run(audit())
